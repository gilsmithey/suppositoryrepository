import ProductIssuesTab from "@/components/ProductIssuesTab";
import { mockIssues } from "@/data/mockIssues";
import { Package } from "lucide-react";

const NAV_TABS = ["Overview", "Product Issues", "Quarantine Queue", "Reports", "Settings"];

export default function Home() {
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Top nav */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-4 sm:px-6">
          <div className="flex items-center gap-6 h-14">
            {/* Logo */}
            <div className="flex items-center gap-2 text-gray-900 font-semibold text-sm mr-4">
              <Package size={16} />
              <span>Ops Dashboard</span>
            </div>

            {/* Tab nav */}
            <nav className="flex items-center gap-0 overflow-x-auto">
              {NAV_TABS.map((tab) => (
                <button
                  key={tab}
                  className={`px-3 py-4 text-sm font-medium whitespace-nowrap border-b-2 transition-colors ${
                    tab === "Product Issues"
                      ? "border-gray-900 text-gray-900"
                      : "border-transparent text-gray-500 hover:text-gray-700"
                  }`}
                >
                  {tab}
                </button>
              ))}
            </nav>
          </div>
        </div>
      </header>

      {/* Page content */}
      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-6">
        {/* Page header */}
        <div className="mb-6">
          <h1 className="text-xl font-semibold text-gray-900">Product Issues</h1>
          <p className="text-sm text-gray-500 mt-0.5">
            Active quality flags, recalls, and compliance issues across your product catalog.
          </p>
        </div>

        {/* Issues tab */}
        <ProductIssuesTab issues={mockIssues} />
      </main>
    </div>
  );
}
