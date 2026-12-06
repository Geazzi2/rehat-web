import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import HeroSection from '../components/HeroSection.jsx';
import CatalogSection from '../components/CatalogSection.jsx';
import WorkflowAndEthics from '../components/WorkflowAndEthics.jsx';
import FaqSection from '../components/FaqSection.jsx';
import BeforeAfterModal from '../components/BeforeAfterModal.jsx';
import LivePreviewModal from '../components/LivePreviewModal.jsx';

export default function HomePage() {
  const [activeTab, setActiveTab] = useState('akademik');
  const [beforeAfterState, setBeforeAfterState] = useState(null);
  const [livePreviewState, setLivePreviewState] = useState(null);
  const location = useLocation();

  useEffect(() => {
    if (location.hash === '#katalog') {
      const target = document.getElementById('katalog');
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }
  }, [location.hash]);

  function handleJumpToCategory(categoryId) {
    setActiveTab(categoryId);
    const target = document.getElementById('katalog');
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  return (
    <main>
      <HeroSection onJumpToCategory={handleJumpToCategory} />

      <CatalogSection
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        onOpenBeforeAfter={(previewSku, sourceItem) =>
          setBeforeAfterState({ previewSku, sourceItem })
        }
        onOpenLivePreview={(previewSku, sourceItem) =>
          setLivePreviewState({ previewSku, sourceItem })
        }
      />

      <WorkflowAndEthics />

      <FaqSection />

      {beforeAfterState && (
        <BeforeAfterModal
          previewSku={beforeAfterState.previewSku}
          sourceItem={beforeAfterState.sourceItem}
          onClose={() => setBeforeAfterState(null)}
        />
      )}

      {livePreviewState && (
        <LivePreviewModal
          previewSku={livePreviewState.previewSku}
          sourceItem={livePreviewState.sourceItem}
          onClose={() => setLivePreviewState(null)}
        />
      )}
    </main>
  );
}
