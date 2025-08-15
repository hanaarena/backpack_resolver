import "./App.css";
import BackpackGrid from "@/components/BackpackGrid";
import ItemsGrid from "@/components/ItemsGrid";

function App() {
  return (
    <>
      <div className="app-background" />
      <div className="relative p-2 flex gap-2">
        <div>
          <div className="font-bold text-xl">Inventory</div>
          <BackpackGrid width={9} height={9} />
        </div>
        <div>
          <div className="font-bold text-xl">Items</div>
          <ItemsGrid />
        </div>
      </div>
    </>
  );
}

export default App;
