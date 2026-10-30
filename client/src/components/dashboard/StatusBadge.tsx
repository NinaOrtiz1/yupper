import { Badge } from '@/components/ui/Badge';
import { statusLabel, statusTone } from '@/lib/format';

export function StatusBadge({ status }: { status: string }) {
  return (
    <Badge tone={statusTone(status)} dot>
      {statusLabel(status)}
    </Badge>
  );
}
