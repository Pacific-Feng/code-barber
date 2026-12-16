import unittest

import metricpipe


class BasicTest(unittest.TestCase):
    def test_cpu_percent(self):
        out = metricpipe.run("cpu", [{"host": " Web1 ", "ts": "10", "value": 0.257}])
        self.assertEqual(out, [{"ts": 10, "host": "web1", "value": 25.7, "unit": "%"}])

    def test_memory_mib(self):
        out = metricpipe.run("memory", [{"host": "db", "ts": 5, "value": 3145728}])
        self.assertEqual(out[0]["value"], 3.0)

    def test_registered(self):
        self.assertIn("cpu", metricpipe.list_transforms())


if __name__ == "__main__":
    unittest.main()
