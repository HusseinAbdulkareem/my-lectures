import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ALL } from "@/pages/QuestionsPage/schema";

export default function QuestionsFilters({ quizzes, quiz, onQuizChange }) {
  return (
    <Select value={quiz} onValueChange={onQuizChange}>
      <SelectTrigger className="w-48">
        <SelectValue placeholder="الاختبار" />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value={ALL}>كل الاختبارات</SelectItem>
        {quizzes.map((quizItem) => (
          <SelectItem key={quizItem._id} value={quizItem._id}>
            {quizItem.title?.ar}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
