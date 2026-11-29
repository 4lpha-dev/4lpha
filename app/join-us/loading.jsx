import LoadingVisual from "@/components/LoadingScreen/LoadingVisual";
import "@/components/LoadingScreen/LoadingScreen.css";

export default function Loading() {
  return (
    <div className="loader-screen" role="status" aria-label="Loading 4LPHA">
      <LoadingVisual />
    </div>
  );
}
