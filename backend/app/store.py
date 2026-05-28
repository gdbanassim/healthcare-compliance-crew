"""
Simple in-memory store for scan records.
No database needed — resets on server restart.
"""
from app.schemas.models import ScanRecord


class InMemoryStore:
    def __init__(self) -> None:
        self._scans: dict[str, ScanRecord] = {}

    def create(self, scan: ScanRecord) -> ScanRecord:
        self._scans[scan.id] = scan
        return scan

    def get(self, scan_id: str) -> ScanRecord | None:
        return self._scans.get(scan_id)

    def update(self, scan: ScanRecord) -> ScanRecord:
        self._scans[scan.id] = scan
        return scan

    def list_all(self) -> list[ScanRecord]:
        return sorted(
            self._scans.values(),
            key=lambda s: s.created_at,
            reverse=True,
        )

    def delete(self, scan_id: str) -> bool:
        if scan_id in self._scans:
            del self._scans[scan_id]
            return True
        return False


# Singleton — import this everywhere
scan_store = InMemoryStore()