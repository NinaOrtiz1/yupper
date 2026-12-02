import json
import os
import sqlite3
import sys
from contextlib import closing
from pathlib import Path


TABLES = (
    "User",
    "PasswordResetToken",
    "Merchant",
    "Category",
    "Service",
    "Product",
    "ServiceRequest",
    "Notification",
    "NewsPost",
    "SiteContent",
    "ContactMessage",
    "ActivityLog",
)


def check_integrity(connection: sqlite3.Connection, label: str) -> None:
    result = connection.execute("PRAGMA integrity_check").fetchone()
    if result is None or result[0] != "ok":
        raise RuntimeError(f"Falló la integridad de {label}: {result}")


def main() -> None:
    if len(sys.argv) != 4:
        raise RuntimeError("Uso: export-sqlite.py <origen.db> <respaldo.db> <exportacion.json>")

    source_path, backup_path, export_path = (Path(value).resolve() for value in sys.argv[1:])
    if not source_path.is_file():
        raise FileNotFoundError(f"No se encontró la base SQLite: {source_path}")
    if source_path in (backup_path, export_path) or backup_path == export_path:
        raise ValueError("El origen, el respaldo y la exportación deben ser archivos diferentes.")
    if backup_path.exists():
        raise FileExistsError(f"El respaldo ya existe; no se sobrescribió: {backup_path}")
    if export_path.exists():
        raise FileExistsError(f"La exportación ya existe; no se sobrescribió: {export_path}")

    backup_path.parent.mkdir(parents=True, exist_ok=True)
    export_path.parent.mkdir(parents=True, exist_ok=True)
    temporary_export = export_path.with_name(f"{export_path.name}.{os.getpid()}.tmp")
    if temporary_export.exists():
        raise FileExistsError(f"El archivo temporal ya existe: {temporary_export}")

    try:
        source_uri = f"{source_path.as_uri()}?mode=ro"
        with closing(sqlite3.connect(source_uri, uri=True)) as source:
            check_integrity(source, "la base SQLite original")
            with closing(sqlite3.connect(backup_path)) as backup:
                source.backup(backup)
                check_integrity(backup, "el respaldo SQLite")

        with closing(sqlite3.connect(backup_path)) as backup:
            foreign_key_errors = backup.execute("PRAGMA foreign_key_check").fetchmany(10)
            if foreign_key_errors:
                raise RuntimeError(f"El respaldo contiene relaciones inválidas: {foreign_key_errors}")

            backup.row_factory = sqlite3.Row
            tables = {
                row[0]
                for row in backup.execute(
                    "SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%'"
                )
            }
            missing = [table for table in TABLES if table not in tables]
            if missing:
                raise RuntimeError(f"Faltan tablas esperadas: {', '.join(missing)}")
            export = {
                table: [dict(row) for row in backup.execute(f'SELECT * FROM "{table}"')]
                for table in TABLES
            }

        with temporary_export.open("x", encoding="utf-8", newline="\n") as file:
            json.dump(export, file, ensure_ascii=False, separators=(",", ":"))
        temporary_export.rename(export_path)
    finally:
        if temporary_export.exists():
            temporary_export.unlink()

    print(f"Respaldo SQLite íntegro: {backup_path}")
    print(f"Exportación verificada: {sum(map(len, export.values()))} documentos en {len(TABLES)} colecciones.")


if __name__ == "__main__":
    main()
