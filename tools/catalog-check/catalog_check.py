#!/usr/bin/env python3
"""Проверка товарного каталога CSV без загрузки в сеть."""
import argparse
import csv
import json
from decimal import Decimal, InvalidOperation
from pathlib import Path

def inspect(rows):
    seen, issues = set(), []
    for n, row in enumerate(rows, 2):
        sku = (row.get("sku") or "").strip()
        name = (row.get("name") or "").strip()
        def issue(message):
            issues.append({"row": n, "sku": sku, "message": message})
        if not sku:
            issue("Пустой sku")
        elif sku.casefold() in seen:
            issue("Повторный sku")
        else:
            seen.add(sku.casefold())
        if not name:
            issue("Пустое название")
        try:
            price = Decimal((row.get("price") or "").strip().replace(",", "."))
            if not price.is_finite() or price <= 0:
                raise ValueError()
        except (InvalidOperation, ValueError):
            issue("Цена должна быть положительным числом")
        try:
            stock = int((row.get("stock") or "").strip())
            if stock < 0:
                raise ValueError()
        except ValueError:
            issue("Остаток должен быть целым неотрицательным числом")
    return issues

def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("csv_file", type=Path)
    a = p.parse_args()
    try:
        with a.csv_file.open(encoding="utf-8-sig", newline="") as f:
            reader = csv.DictReader(f)
            if not {"sku", "name", "price", "stock"} <= set(reader.fieldnames or []):
                p.error("Нужны столбцы sku,name,price,stock")
            issues = inspect(reader)
    except (OSError, UnicodeError, csv.Error) as e:
        p.error(str(e))
    print(json.dumps({"issues": issues}, ensure_ascii=False, indent=2))
    return int(bool(issues))

if __name__ == "__main__":
    raise SystemExit(main())
