import unittest
from catalog_check import inspect

class CatalogTests(unittest.TestCase):
    def test_valid(self):
        self.assertEqual(inspect([dict(sku="A", name="Test", price="12.50", stock="0")]), [])
    def test_invalid(self):
        self.assertEqual(len(inspect([dict(sku="A", name="Test", price="NaN", stock="-1"),
                                      dict(sku="a", name="", price="1", stock="1")])), 4)

if __name__ == "__main__":
    unittest.main()
