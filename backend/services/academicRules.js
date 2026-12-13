// Subject course, semester and branches relationship checks
export function checkSubjectRelations(subject, semester, branches) {
  const id = (value) => String(value);
  if (!semester || id(semester.courseId) !== id(subject.courseId)) return 'Semester does not belong to selected course.';
  const allowed = semester.branchIds.map(id);
  for (const branchId of subject.branchIds.map(id)) {
    const branch = branches.find((b) => id(b._id) === branchId);
    if (!branch || id(branch.courseId) !== id(subject.courseId)) return 'Branch does not belong to selected course.';
    if (!allowed.includes(branchId)) return 'Semester is not offered for this branch.';
  }
  return null;
}
