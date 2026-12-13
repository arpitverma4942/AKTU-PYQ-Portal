import useList from '../hooks/useList.js';
import Select from './Select.jsx';

export default function Filters({ value: v = {}, onChange, version, title = "🎯 Filter Papers" }) {
  const courses = useList('/courses', version);
  const years = useList('/exam-years', version);
  const branches = useList(v.courseId && `/branches?courseId=${v.courseId}`, version);
  const semesters = useList(v.branchId && `/semesters?courseId=${v.courseId}&branchIds=${v.branchId}`, version);
  const subjects = useList(v.semesterId && `/subjects?semesterId=${v.semesterId}&branchIds=${v.branchId}`, version);

  const hasFilter = v.courseId || v.examYearId || v.branchId || v.semesterId || v.subjectId;

  return (
    <div className="filters-card">
      <div className="filters-header">
        <h2 style={{ fontSize: '1.25rem', margin: 0, color: 'var(--text-main)' }}>{title}</h2>
        {hasFilter && (
          <button
            type="button"
            className="btn-text-danger"
            onClick={() => onChange({})}
          >
            Clear filters ✖
          </button>
        )}
      </div>
      <div className="grid grid-5">
        <Select
          label="Course"
          items={courses}
          value={v.courseId}
          onChange={(courseId) => onChange({ courseId, examYearId: v.examYearId })}
          placeholder="All Courses"
        />
        <Select
          label="Exam Year"
          items={years}
          text={(y) => y.year}
          value={v.examYearId}
          onChange={(examYearId) => onChange({ ...v, examYearId })}
          placeholder="All Years"
        />
        <Select
          label="Branch"
          items={branches}
          value={v.branchId}
          onChange={(branchId) => onChange({ courseId: v.courseId, examYearId: v.examYearId, branchId })}
          placeholder="Select Branch"
          disabledText={!v.courseId ? "Select Course first" : "No branches found"}
        />
        <Select
          label="Semester"
          items={semesters}
          text={(s) => `Semester ${s.number}`}
          value={v.semesterId}
          onChange={(semesterId) => onChange({ ...v, semesterId, subjectId: '' })}
          placeholder="Select Semester"
          disabledText={!v.branchId ? "Select Branch first" : "No semesters found"}
        />
        <Select
          label="Subject"
          items={subjects}
          text={(s) => `${s.name} (${s.code})`}
          value={v.subjectId}
          onChange={(subjectId) => onChange({ ...v, subjectId })}
          placeholder="Select Subject"
          disabledText={!v.semesterId ? "Select Semester first" : "No subjects found"}
        />
      </div>
    </div>
  );
}
