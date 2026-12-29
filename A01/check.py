"""Compatibility entry point for the data-driven validator."""
import runpy
from pathlib import Path
runpy.run_path(str(Path(__file__).resolve().parents[1] / 'tools/check.py'), run_name='__main__')
