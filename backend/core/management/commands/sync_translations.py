"""Sync Translation rows with the frontend message dictionaries.

Usage:
    python manage.py sync_translations --push   # messages/*.json -> DB (upsert)
    python manage.py sync_translations --pull   # DB -> messages/*.json (rewrite files)

The frontend `messages/` directory is treated as an importable/exportable
snapshot; the DB is the source of truth.
"""

import json
from pathlib import Path

from django.conf import settings
from django.core.management.base import BaseCommand

from core.models import Translation

LOCALES = ("en", "ru", "ky")
LANGS = ("en", "ru", "ky")


def _messages_dir() -> Path:
    return Path(settings.BASE_DIR).parent / "frontend" / "messages"


def _section_for(key: str) -> str:
    return key.split(".", 1)[0] if "." in key else ""


def _flatten(obj: dict, prefix: str = "") -> dict[str, str]:
    """Flatten nested dict to dotted keys (home.heroTitle, ...)."""
    out: dict[str, str] = {}
    for k, v in obj.items():
        key = f"{prefix}.{k}" if prefix else k
        if isinstance(v, dict):
            out.update(_flatten(v, key))
        else:
            out[key] = "" if v is None else str(v)
    return out


def _load_messages() -> dict[str, dict[str, str]]:
    mdir = _messages_dir()
    data: dict[str, dict[str, str]] = {}
    for locale in LOCALES:
        path = mdir / f"{locale}.json"
        if path.exists():
            with path.open("r", encoding="utf-8") as fh:
                data[locale] = _flatten(json.load(fh))
        else:
            data[locale] = {}
    return data


def _push() -> int:
    data = _load_messages()
    # Union of all keys
    keys = sorted({k for locale in data.values() for k in locale})
    created = updated = 0
    for key in keys:
        section = _section_for(key)
        defaults = {
            "section": section,
            "value_en": data["en"].get(key, ""),
            "value_ru": data["ru"].get(key, ""),
            "value_ky": data["ky"].get(key, ""),
        }
        obj, was_created = Translation.objects.update_or_create(
            key=key, defaults=defaults
        )
        if was_created:
            created += 1
        else:
            updated += 1
    return created, updated


def _pull() -> int:
    mdir = _messages_dir()
    mdir.mkdir(parents=True, exist_ok=True)
    objs = Translation.objects.order_by("key")
    by_locale: dict[str, dict[str, str]] = {loc: {} for loc in LOCALES}
    for t in objs:
        by_locale["en"][t.key] = t.value_en
        by_locale["ru"][t.key] = t.value_ru
        by_locale["ky"][t.key] = t.value_ky

    # Rebuild nested structure from dotted keys
    nested: dict[str, dict] = {"en": {}, "ru": {}, "ky": {}}
    for locale in LOCALES:
        root = nested[locale]
        for key, value in by_locale[locale].items():
            parts = key.split(".")
            node = root
            for part in parts[:-1]:
                node = node.setdefault(part, {})
            node[parts[-1]] = value

    for locale in LOCALES:
        path = mdir / f"{locale}.json"
        with path.open("w", encoding="utf-8") as fh:
            json.dump(nested[locale], fh, ensure_ascii=False, indent=2)
            fh.write("\n")
    return len(objs)


class Command(BaseCommand):
    help = "Sync Translation rows with frontend/messages/*.json dictionaries."

    def add_arguments(self, parser):
        group = parser.add_mutually_exclusive_group(required=True)
        group.add_argument("--push", action="store_true", help="messages/*.json -> DB (upsert)")
        group.add_argument("--pull", action="store_true", help="DB -> messages/*.json (rewrite)")

    def handle(self, *args, **options):
        if options["push"]:
            created, updated = _push()
            self.stdout.write(
                self.style.SUCCESS(f"Pushed dictionaries: {created} created, {updated} updated.")
            )
        elif options["pull"]:
            count = _pull()
            self.stdout.write(
                self.style.SUCCESS(f"Pulled {count} translations into messages/ ({', '.join(LOCALES)}).")
            )