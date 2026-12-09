import { GoToTop } from "@/components/GoToTop";
import { PageHeader } from "@/components/PageHeader";
import { Recommendations } from "@/components/Recommendations";
import { ReflectionHero } from "@/components/ReflectionHero";
import { RootCauseSection } from "@/components/RootCauseSection";
import { RaporNavbar } from "@/components/spmp/RaporNavbar";
import { TabBar } from "@/components/TabBar";

export default function Page() {
  return (
    <>
      <div className="spmp">
        <RaporNavbar />
      </div>
      <main>
        <PageHeader />
        <TabBar />
        <RootCauseSection />
        <ReflectionHero />
        <Recommendations />
      </main>
      <GoToTop />
    </>
  );
}
