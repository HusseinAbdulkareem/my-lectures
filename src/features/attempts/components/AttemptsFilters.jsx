import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ALL, getQuizTitle, getStudentName } from "@/pages/AttemptsPage/schema";

export default function AttemptsFilters({ quizzes, quiz, onQuizChange, students, student, onStudentChange, result, onResultChange, canManage }) {
  return (
    <>
      <Select value={quiz} onValueChange={onQuizChange}>
        <SelectTrigger className="w-44">
          <SelectValue placeholder="الاختبار" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value={ALL}>كل الاختبارات</SelectItem>
          {quizzes.map((quizItem) => (
            <SelectItem key={quizItem._id} value={quizItem._id}>
              {getQuizTitle(quizItem)}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      {canManage && (
        <Select value={student} onValueChange={onStudentChange}>
          <SelectTrigger className="w-44">
            <SelectValue placeholder="الطالب" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL}>كل الطلاب</SelectItem>
            {students.map((studentItem) => (
              <SelectItem key={studentItem._id} value={studentItem._id}>
                {getStudentName(studentItem)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      )}

      <Select value={result} onValueChange={onResultChange}>
        <SelectTrigger className="w-36">
          <SelectValue placeholder="النتيجة" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value={ALL}>الكل</SelectItem>
          <SelectItem value="true">ناجح</SelectItem>
          <SelectItem value="false">راسب</SelectItem>
        </SelectContent>
      </Select>
    </>
  );
}
