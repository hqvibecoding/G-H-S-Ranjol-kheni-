import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import {
  BOOTSTRAPPED_ADMIN_EMAIL,
  OperationType,
  auth,
  db,
  handleFirestoreError,
} from '../firebase';
import { getSamplePortalData } from '../data/sampleData';
import type {
  AcademicResult,
  AdminUser,
  CollegeEvent,
  CollegeInfo,
  EventCategory,
  FacultyMember,
  PortalData,
  SportsAchievement,
  StudentMemory,
  TimelineMilestone,
} from '../types/portal';

function stripUndefined<T extends Record<string, unknown>>(obj: T): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(obj)) {
    if (v !== undefined) {
      out[k] = v;
    }
  }
  return out;
}

export async function checkIsAdminUser(): Promise<{
  isAdmin: boolean;
  role: 'super_admin' | 'editor' | null;
  isBootstrapped: boolean;
}> {
  const user = auth.currentUser;
  if (!user || !user.emailVerified) {
    return { isAdmin: false, role: null, isBootstrapped: false };
  }
  if (user.email === BOOTSTRAPPED_ADMIN_EMAIL) {
    return { isAdmin: true, role: 'super_admin', isBootstrapped: true };
  }
  try {
    const snap = await getDoc(doc(db, 'admins', user.uid));
    if (snap.exists()) {
      const data = snap.data() as { role?: 'super_admin' | 'editor' };
      return {
        isAdmin: true,
        role: data.role ?? 'editor',
        isBootstrapped: false,
      };
    }
    return { isAdmin: false, role: null, isBootstrapped: false };
  } catch {
    return { isAdmin: false, role: null, isBootstrapped: false };
  }
}

const PUBLIC_CACHE_KEY = 'college_portal_public_cache_v3';
const PUBLIC_CACHE_TTL_MS = 30 * 60 * 1000;
let inFlightPublicLoad: Promise<PortalData> | null = null;

export function getCachedPortalData(): PortalData | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(PUBLIC_CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { savedAt?: number; data?: PortalData };
    if (!parsed.savedAt || !parsed.data) return null;
    if (Date.now() - parsed.savedAt > PUBLIC_CACHE_TTL_MS) return null;
    return parsed.data;
  } catch {
    return null;
  }
}

function setCachedPortalData(data: PortalData): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(
      PUBLIC_CACHE_KEY,
      JSON.stringify({ savedAt: Date.now(), data })
    );
  } catch {
    // Ignore storage quota errors in restricted browsing modes
  }
}

export function clearCachedPortalData(): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(PUBLIC_CACHE_KEY);
  } catch {
    // Ignore storage errors
  }
}

export async function loadPortalData(
  includeUnconsentedStudents = false,
  bypassCache = false
): Promise<PortalData> {
  const fallback = getSamplePortalData();

  if (!includeUnconsentedStudents && !bypassCache) {
    const cached = getCachedPortalData();
    if (cached) return cached;
    if (inFlightPublicLoad) return inFlightPublicLoad;
  }

  const performLoad = async (): Promise<PortalData> => {
    try {
      const [
        metaSnap,
        collegeSnap,
        facultySnap,
        academicSnap,
        eventsSnap,
        categoriesSnap,
        sportsSnap,
        studentsSnap,
        timelineSnap,
      ] = await Promise.all([
        getDoc(doc(db, 'meta', 'seedStatus')),
        getDoc(doc(db, 'collegeInfo', 'main')),
        getDocs(query(collection(db, 'faculty'), orderBy('displayOrder', 'asc'), limit(100))),
        // Public UI does not display Academic Results; skip reads for public visitors to save quota at scale
        includeUnconsentedStudents
          ? getDocs(query(collection(db, 'academicResults'), limit(30)))
          : Promise.resolve(null),
        getDocs(query(collection(db, 'events'), limit(60))),
        getDocs(query(collection(db, 'eventCategories'), orderBy('displayOrder', 'asc'), limit(40))),
        getDocs(query(collection(db, 'sports'), limit(60))),
        includeUnconsentedStudents
          ? getDocs(query(collection(db, 'students'), limit(120)))
          : getDocs(
              query(
                collection(db, 'students'),
                where('consentConfirmed', '==', true),
                limit(120)
              )
            ),
        getDocs(query(collection(db, 'timeline'), orderBy('sortYear', 'asc'), limit(60))),
      ]);

      const isCloudInitialized = metaSnap.exists() && Boolean(metaSnap.data()?.initialized);

      const collegeInfo: CollegeInfo = collegeSnap.exists()
        ? ({ id: collegeSnap.id, ...collegeSnap.data() } as CollegeInfo)
        : fallback.collegeInfo;

      const faculty: FacultyMember[] = !facultySnap.empty
        ? facultySnap.docs.map((d) => ({ id: d.id, ...d.data() } as FacultyMember))
        : isCloudInitialized
        ? []
        : fallback.faculty;

      const academicResults: AcademicResult[] =
        academicSnap && !academicSnap.empty
          ? academicSnap.docs.map((d) => ({ id: d.id, ...d.data() } as AcademicResult))
          : isCloudInitialized
          ? []
          : fallback.academicResults;

      const events: CollegeEvent[] = !eventsSnap.empty
        ? eventsSnap.docs.map((d) => ({ id: d.id, ...d.data() } as CollegeEvent))
        : isCloudInitialized
        ? []
        : fallback.events;

      const eventCategories: EventCategory[] = !categoriesSnap.empty
        ? categoriesSnap.docs.map((d) => ({ id: d.id, ...d.data() } as EventCategory))
        : isCloudInitialized
        ? []
        : fallback.eventCategories;

      const sports: SportsAchievement[] = !sportsSnap.empty
        ? sportsSnap.docs.map((d) => ({ id: d.id, ...d.data() } as SportsAchievement))
        : isCloudInitialized
        ? []
        : fallback.sports;

      const students: StudentMemory[] = !studentsSnap.empty
        ? studentsSnap.docs.map((d) => ({ id: d.id, ...d.data() } as StudentMemory))
        : isCloudInitialized
        ? []
        : fallback.students;

      const timeline: TimelineMilestone[] = !timelineSnap.empty
        ? timelineSnap.docs.map((d) => ({ id: d.id, ...d.data() } as TimelineMilestone))
        : isCloudInitialized
        ? []
        : fallback.timeline;

      const result: PortalData = {
        collegeInfo,
        faculty,
        academicResults,
        events,
        eventCategories,
        sports,
        students,
        timeline,
        isCloudInitialized,
      };

      if (!includeUnconsentedStudents) {
        setCachedPortalData(result);
      }

      return result;
    } catch (error) {
      console.warn('Falling back to sample preview data:', error);
      return fallback;
    }
  };

  if (!includeUnconsentedStudents && !bypassCache) {
    inFlightPublicLoad = performLoad().finally(() => {
      inFlightPublicLoad = null;
    });
    return inFlightPublicLoad;
  }

  return performLoad();
}

export async function initializeDatabaseWithSampleData(): Promise<void> {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error('Admin authentication required.');

  const sample = getSamplePortalData();
  const batch = writeBatch(db);

  try {
    const { id: _cid, updatedAt: _cu, ...collegeFields } = sample.collegeInfo;
    batch.set(
      doc(db, 'collegeInfo', 'main'),
      stripUndefined({
        ...collegeFields,
        updatedAt: serverTimestamp(),
      })
    );

    for (const f of sample.faculty) {
      const { id, createdAt: _c, updatedAt: _u, ...fields } = f;
      batch.set(
        doc(db, 'faculty', id),
        stripUndefined({
          ...fields,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        })
      );
    }

    for (const r of sample.academicResults) {
      const { id, createdAt: _c, updatedAt: _u, ...fields } = r;
      batch.set(
        doc(db, 'academicResults', id),
        stripUndefined({
          ...fields,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        })
      );
    }

    for (const cat of sample.eventCategories) {
      const { id, createdAt: _c, ...fields } = cat;
      batch.set(
        doc(db, 'eventCategories', id),
        stripUndefined({
          ...fields,
          createdAt: serverTimestamp(),
        })
      );
    }

    for (const ev of sample.events) {
      const { id, createdAt: _c, updatedAt: _u, ...fields } = ev;
      batch.set(
        doc(db, 'events', id),
        stripUndefined({
          ...fields,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        })
      );
    }

    for (const sp of sample.sports) {
      const { id, createdAt: _c, updatedAt: _u, ...fields } = sp;
      batch.set(
        doc(db, 'sports', id),
        stripUndefined({
          ...fields,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        })
      );
    }

    for (const st of sample.students) {
      const { id, createdAt: _c, updatedAt: _u, ...fields } = st;
      batch.set(
        doc(db, 'students', id),
        stripUndefined({
          ...fields,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        })
      );
    }

    for (const tl of sample.timeline) {
      const { id, createdAt: _c, updatedAt: _u, ...fields } = tl;
      batch.set(
        doc(db, 'timeline', id),
        stripUndefined({
          ...fields,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        })
      );
    }

    batch.set(doc(db, 'meta', 'seedStatus'), {
      initialized: true,
      initializedBy: uid,
      initializedAt: serverTimestamp(),
    });

    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'meta/seedStatus');
  }
}

export async function saveCollegeInfo(info: CollegeInfo): Promise<void> {
  const path = 'collegeInfo/main';
  try {
    const { id: _id, updatedAt: _u, ...rest } = info;
    await setDoc(
      doc(db, 'collegeInfo', 'main'),
      stripUndefined({
        ...rest,
        updatedAt: serverTimestamp(),
      })
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function upsertFaculty(item: FacultyMember, isNew: boolean): Promise<void> {
  const path = `faculty/${item.id}`;
  try {
    const ref = doc(db, 'faculty', item.id);
    const { id: _id, createdAt: _c, updatedAt: _u, ...rest } = item;
    if (isNew) {
      await setDoc(
        ref,
        stripUndefined({
          ...rest,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        })
      );
    } else {
      const existingSnap = await getDoc(ref);
      const existingCreatedAt = existingSnap.exists()
        ? existingSnap.data()?.createdAt ?? serverTimestamp()
        : serverTimestamp();
      await setDoc(
        ref,
        stripUndefined({
          ...rest,
          createdAt: existingCreatedAt,
          updatedAt: serverTimestamp(),
        })
      );
    }
  } catch (error) {
    handleFirestoreError(error, isNew ? OperationType.CREATE : OperationType.UPDATE, path);
  }
}

export async function deleteFaculty(id: string): Promise<void> {
  const path = `faculty/${id}`;
  try {
    await deleteDoc(doc(db, 'faculty', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function upsertAcademicResult(item: AcademicResult, isNew: boolean): Promise<void> {
  const path = `academicResults/${item.id}`;
  try {
    const ref = doc(db, 'academicResults', item.id);
    const { id: _id, createdAt: _c, updatedAt: _u, ...rest } = item;
    const existingSnap = !isNew ? await getDoc(ref) : null;
    await setDoc(
      ref,
      stripUndefined({
        ...rest,
        createdAt: existingSnap?.exists() ? existingSnap.data()?.createdAt : serverTimestamp(),
        updatedAt: serverTimestamp(),
      })
    );
  } catch (error) {
    handleFirestoreError(error, isNew ? OperationType.CREATE : OperationType.UPDATE, path);
  }
}

export async function deleteAcademicResult(id: string): Promise<void> {
  const path = `academicResults/${id}`;
  try {
    await deleteDoc(doc(db, 'academicResults', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function upsertEvent(item: CollegeEvent, isNew: boolean): Promise<void> {
  const path = `events/${item.id}`;
  try {
    const ref = doc(db, 'events', item.id);
    const { id: _id, createdAt: _c, updatedAt: _u, ...rest } = item;
    const existingSnap = !isNew ? await getDoc(ref) : null;
    await setDoc(
      ref,
      stripUndefined({
        ...rest,
        createdAt: existingSnap?.exists() ? existingSnap.data()?.createdAt : serverTimestamp(),
        updatedAt: serverTimestamp(),
      })
    );
  } catch (error) {
    handleFirestoreError(error, isNew ? OperationType.CREATE : OperationType.UPDATE, path);
  }
}

export async function deleteEvent(id: string): Promise<void> {
  const path = `events/${id}`;
  try {
    await deleteDoc(doc(db, 'events', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function createEventCategory(cat: EventCategory): Promise<void> {
  const path = `eventCategories/${cat.id}`;
  try {
    const { id: _id, createdAt: _c, ...rest } = cat;
    await setDoc(
      doc(db, 'eventCategories', cat.id),
      stripUndefined({
        ...rest,
        createdAt: serverTimestamp(),
      })
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function deleteEventCategory(id: string): Promise<void> {
  const path = `eventCategories/${id}`;
  try {
    await deleteDoc(doc(db, 'eventCategories', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function upsertSport(item: SportsAchievement, isNew: boolean): Promise<void> {
  const path = `sports/${item.id}`;
  try {
    const ref = doc(db, 'sports', item.id);
    const { id: _id, createdAt: _c, updatedAt: _u, ...rest } = item;
    const existingSnap = !isNew ? await getDoc(ref) : null;
    await setDoc(
      ref,
      stripUndefined({
        ...rest,
        createdAt: existingSnap?.exists() ? existingSnap.data()?.createdAt : serverTimestamp(),
        updatedAt: serverTimestamp(),
      })
    );
  } catch (error) {
    handleFirestoreError(error, isNew ? OperationType.CREATE : OperationType.UPDATE, path);
  }
}

export async function deleteSport(id: string): Promise<void> {
  const path = `sports/${id}`;
  try {
    await deleteDoc(doc(db, 'sports', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function upsertStudent(item: StudentMemory, isNew: boolean): Promise<void> {
  const path = `students/${item.id}`;
  try {
    const ref = doc(db, 'students', item.id);
    const { id: _id, createdAt: _c, updatedAt: _u, ...rest } = item;
    const existingSnap = !isNew ? await getDoc(ref) : null;
    await setDoc(
      ref,
      stripUndefined({
        ...rest,
        createdAt: existingSnap?.exists() ? existingSnap.data()?.createdAt : serverTimestamp(),
        updatedAt: serverTimestamp(),
      })
    );
  } catch (error) {
    handleFirestoreError(error, isNew ? OperationType.CREATE : OperationType.UPDATE, path);
  }
}

export async function deleteStudent(id: string): Promise<void> {
  const path = `students/${id}`;
  try {
    await deleteDoc(doc(db, 'students', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function upsertTimeline(item: TimelineMilestone, isNew: boolean): Promise<void> {
  const path = `timeline/${item.id}`;
  try {
    const ref = doc(db, 'timeline', item.id);
    const { id: _id, createdAt: _c, updatedAt: _u, ...rest } = item;
    const existingSnap = !isNew ? await getDoc(ref) : null;
    await setDoc(
      ref,
      stripUndefined({
        ...rest,
        createdAt: existingSnap?.exists() ? existingSnap.data()?.createdAt : serverTimestamp(),
        updatedAt: serverTimestamp(),
      })
    );
  } catch (error) {
    handleFirestoreError(error, isNew ? OperationType.CREATE : OperationType.UPDATE, path);
  }
}

export async function deleteTimeline(id: string): Promise<void> {
  const path = `timeline/${id}`;
  try {
    await deleteDoc(doc(db, 'timeline', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function listAdmins(): Promise<AdminUser[]> {
  const path = 'admins';
  try {
    const snap = await getDocs(query(collection(db, 'admins'), limit(50)));
    return snap.docs.map((d) => ({ uid: d.id, ...d.data() } as AdminUser));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function upsertAdminRole(admin: AdminUser): Promise<void> {
  const path = `admins/${admin.uid}`;
  try {
    await setDoc(doc(db, 'admins', admin.uid), {
      email: admin.email,
      role: admin.role,
      displayName: admin.displayName,
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function removeAdminRole(uid: string): Promise<void> {
  const path = `admins/${uid}`;
  try {
    await deleteDoc(doc(db, 'admins', uid));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function uploadToCloudinary(
  file: File,
  cloudName: string,
  uploadPreset: string
): Promise<string> {
  const formData = new FormData();
  formData.append('file', file);
  formData.append('upload_preset', uploadPreset);
  const res = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/image/upload`, {
    method: 'POST',
    body: formData,
  });
  if (!res.ok) {
    throw new Error('Cloudinary upload failed. Check Cloud Name and unsigned Upload Preset.');
  }
  const data = (await res.json()) as { secure_url?: string };
  if (!data.secure_url) {
    throw new Error('Cloudinary response did not include secure_url.');
  }
  return data.secure_url;
}
