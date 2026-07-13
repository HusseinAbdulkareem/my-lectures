import { RefreshCw } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { ALL, CATEGORY_OPTIONS } from "@/pages/UploadsPage/schema";

export default function UploadsFilters({ category, onCategoryChange, onRefresh, isRefreshing }) {
  return (
    <>
      <Select value={category} onValueChange={onCategoryChange}>
        <SelectTrigger className="w-36">
          <SelectValue placeholder="النوع" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value={ALL}>الكل</SelectItem>
          {CATEGORY_OPTIONS.map((option) => (
            <SelectItem key={option.value} value={option.value}>
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <Button type="button" variant="outline" size="icon" onClick={onRefresh} disabled={isRefreshing} title="تحديث">
        <RefreshCw className={isRefreshing ? "h-4 w-4 animate-spin" : "h-4 w-4"} />
      </Button>
    </>
  );
}
