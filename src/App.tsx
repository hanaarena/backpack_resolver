import "./App.css";
import BackpackGrid from "@/components/BackpackGrid";

function App() {
  return (
    <div className="app-background p-2">
      <div className="font-bold text-xl">Inventory</div>
      <BackpackGrid width={9} height={9} />
    </div>
  );
}

export default App;
