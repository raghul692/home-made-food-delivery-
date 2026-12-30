import { useNavigate } from 'react-router-dom';
import { UtensilsCrossed } from 'lucide-react';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { EmptyState } from '../components/ui/EmptyState';

export default function NotFoundPage() {
  useDocumentTitle('Page Not Found');
  const navigate = useNavigate();

  return (
    <div className="max-w-3xl mx-auto px-4 py-20">
      <EmptyState
        icon={<UtensilsCrossed className="h-8 w-8" />}
        title="404 — This kitchen route doesn't exist"
        description="The page you're looking for may have moved. Head back to today's fresh homemade menu."
        actionLabel="Return to Home Bites"
        onAction={() => navigate('/')}
      />
    </div>
  );
}
