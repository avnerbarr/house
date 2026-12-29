// Compatibility entry point for the data-driven build.
process.argv.push('--design','HaNeviim');
require('../../tools/build.cjs');
