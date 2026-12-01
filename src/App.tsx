/** 应用入口：讲师库页挂载在 /academy/instructors；访问根路径时规范化到该路由（保留查询参数）。 */
import { useEffect } from "react";
import { InstructorLibraryPage } from "./pages/InstructorLibraryPage";

export const INSTRUCTOR_LIBRARY_PATH = "/academy/instructors";

export default function App() {
  useEffect(() => {
    if (typeof window === "undefined") return;
    if (window.location.pathname === "/" || window.location.pathname === "") {
      window.history.replaceState(null, "", INSTRUCTOR_LIBRARY_PATH + window.location.search);
    }
  }, []);

  return <InstructorLibraryPage />;
}
