const fs = require('fs');
const pug = require('pug');

let content;

const pages = [
    {
        "slug": "crypto_forecast",
        "theme": "crypto",

        "meta_description": "Interactive cryptocurrency price forecast visualization using stochastic modeling. View probabilistic price projections for BTCUSDT, ETHUSDT, and LTCUSDT with 95% prediction intervals, mean forecast paths, and real-time tooltips. Powered by D3.js.",
        "meta_keywords": "crypto price forecast, cryptocurrency prediction, stochastic modeling, BTCUSDT forecast, ETHUSDT forecast, LTCUSDT forecast, prediction interval, confidence bands, interactive D3 visualization, crypto trading tools, price projection",
        "meta_title": "Cryptocurrency Price Forecast - Interactive Stochastic Modeling with 95% Prediction Intervals",

        "title": "Crypto Price Forecast"
    },
    {
        "slug": "kill_process",
        "theme": "linux",
    
        "meta_description": "Learn how to safely terminate processes in Linux using kill, pkill, and killall. Understand the difference between SIGTERM, SIGKILL, and SIGHUP, and master best practices for managing processes like a pro",
        "meta_keywords": "linux process management, kill command linux, pkill, killall, sigterm, sigkill, linux signals, process termination, check process linux, systemctl stop",
        "meta_title": "How to Safely Kill Processes in Linux: Signals and Commands",
    
        "title": "Process Termination in Linux: How to Kill Processes the Right Way"
    },
    {
        "slug": "pid_search",
        "theme": "linux",
    
        "meta_description": "Learn how to find process IDs (PID) in Linux with simple commands like pgrep, pidof, ps, top, and htop. Step-by-step guide for beginners with practical examples and tips",
        "meta_keywords": "linux pid, find pid linux, pgrep command, pidof command, ps aux grep, top htop linux, process id linux, how to find pid, linux process management, beginner linux guide",
        "meta_title": "Finding PID in Linux: Beginner’s Guide to pgrep, pidof, ps, top and More",
    
        "title": "Finding PID in Linux: A Complete Beginner’s Guide"
    },
    {
        "slug": "vector_addition",
        "theme": "vectors",
    
        "meta_description": "Vector addition",
        "meta_keywords": "vector, vectors, add, addition, adding, animation, interactive",
        "meta_title": "Vector addition - Interactive Animation",
    
        "title": "Vector addition",

        "script_module": true
    },
    {
        "slug": "vector_subtraction",
        "theme": "vectors",
    
        "meta_description": "Vector subtraction",
        "meta_keywords": "vector, vectors, sub, subtraction, animation, interactive",
        "meta_title": "Vector subtraction - Interactive Animation",
    
        "title": "Vector subtraction",

        "script_module": true
    },
    {
        "slug": "vector_length",
        "theme": "vectors",
    
        "meta_description": "Vector length or vector magnitude. How to calculate vector length and interactive animation.",
        "meta_keywords": "vector, vectors, length, magnitude, norm, formula, animation, interactive",
        "meta_title": "Vector length, magnitude - Interactive Animation",
    
        "title": "Vector length or magnitude",

        "script_module": true
    },
    {
        "slug": "unit_vector",
        "theme": "vectors",
    
        "meta_description": "Unit vector is a vector of length 1 (one)",
        "meta_keywords": "vector, vectors, length, unit, normalized",
        "meta_title": "Unit vector - Interactive Animation",
    
        "title": "Unit vector",

        "script_module": true
    },
    {
        "slug": "cross_product",
        "theme": "vectors",
    
        "meta_description": "Explore the concept of cross product in 3D vectors through an interactive animation. Understand how it produces a new vector perpendicular to the multiplied vectors, with trigonometric significance and the right-hand rule.",
        "meta_keywords": "cross product, vector product, 3D vectors, interactive animation, perpendicular vectors, trigonometric significance, right-hand rule",
        "meta_title": "Cross product | 3D interactive animation",
    
        "title": "Cross product"
    },
    {
        "slug": "dom",
        "theme": "javascript",
    
        "meta_description": "Learn the DOM tree, node types, and how to access, modify, create, and remove nodes with console examples you can follow along on a test page.",
        "meta_keywords": "DOM manipulation, JavaScript DOM, HTML elements, web development, front-end development, nodes, attributes",
        "meta_title": "DOM in JavaScript: Document Object Model Tutorial",
    
        "title": "DOM - Document Object Model"
    },
    {
        "slug": "script_tag",
        "theme": "javascript",
    
        "meta_description": "Learn how to effectively include JavaScript in your web pages using the script-tag and understand the benefits of dynamically loading scripts. Explore techniques such as direct embedding and external file inclusion, along with the 'defer' and 'async' attributes. Discover the use of the link rel='subresource' tag to optimize resource loading, improve performance, and enhance the browsing experience.",
        "meta_keywords": "JavaScript inclusion, script tag, direct embedding, external file inclusion, 'defer' attribute, 'async' attribute, dynamic script loading, resource optimization, performance enhancement, 'subresource' tag, web development, front-end programming.",
        "meta_title": "Understanding JavaScript Inclusion in HTML: Embedding Scripts, External Files, and Key Considerations",
    
        "title": "Inserting JavaScript into an HTML page"
    },
    {
        "slug": "geoint_map",
        "theme": "geoguessing",
    
        "meta_description": "Improve your GeoGuessr game with our comprehensive training tool. Interactive world map featuring road signs, distance markers, and landmarks from different countries. Perfect for learning location-specific clues.",
        "meta_keywords": "road distance markers, geoguessr clues, interactive world map, location guessing game, country identification, geoguessr tips, world geography practice, geoguessr street clues",
        "meta_title": "GeoGuessr Training Tool - Learn Country-Specific Street Elements & Road Markers",
    
        "title": "GeoGuessr Clue Map",

        "script_module": true
    },
    {
        "slug": "spanish_vs_portuguese",
        "theme": "geoguessing",
    
        "meta_description": "A practical guide to visually distinguishing Spanish from Portuguese using street signs, public text, and common written patterns. Designed for language spotters and those engaged in geographic identification through visual clues",
        "meta_keywords": "Spanish vs Portuguese, street signs language identification, visual language clues, geographic language analysis, Iberian languages, language spotting, how to recognize Portuguese, how to recognize Spanish, language identification on signs",
        "meta_title": "How to Visually Distinguish Spanish from Portuguese",
    
        "title": "Spanish vs Portuguese: Visual Language Clues"
    },
    {
        "slug": "variables_in_js",
        "theme": "javascript",
    
        "meta_description": "Learn about JavaScript variables and their types: var, let, and const. Understand variable scoping, initialization, and best practices for improved code quality. Discover how to declare variables, handle global and block scopes, and ensure immutability with const.",
        "meta_keywords": "JavaScript variables, var, let, const, variable scoping, variable types, variable declaration, global scope, block scope, const correctness, variable immutability, code quality",
        "meta_title": "JavaScript Variables: Understanding var, let, and const",
    
        "title": "Variables in JavaScript"
    },
    {
		"slug": "functions_javascript",
        "theme": "javascript",
    
        "meta_description": "Learn about JavaScript functions, including different syntax options, how arguments work, and the behavior of functions in ECMAScript. Explore examples and understand the nuances of defining and using functions in JavaScript",
        "meta_keywords": "JavaScript functions, function declaration, function expression, arrow functions, ECMAScript arguments, function behavior",
        "meta_title": "Understanding Functions in JavaScript: Syntax, Usage, and Examples",
    
        "title": "Functions in JavaScript"
	},
    {
        "slug": "numbers_in_js",
        "theme": "javascript",
    
        "meta_description": "Learn about the different types of numbers in JavaScript, including integers, floating-point numbers, NaN, and Infinity. Understand how to handle conversions and avoid common pitfalls with Number, parseInt, and parseFloat functions. Get insights into the complexities of JavaScript numbers and improve your coding precision.",
        "meta_keywords": "JavaScript numbers, integers, floating-point numbers, NaN, Infinity, Number, parseInt, parseFloat, conversions, coding precision, JavaScript data types.",
        "meta_title": "JavaScript Numbers: Integers, Floating-Point, NaN, and Infinity Explained",
    
        "title": "Numbers in JavaScript"
    },
    {
        "slug": "strings_in_js",
        "theme": "javascript",
    
        "meta_description": "Explore the world of JavaScript strings in this comprehensive guide! Learn how to create, manipulate, and interpolate strings with ease. Discover the power of template literals and raw strings for better code efficiency.",
        "meta_keywords": "JavaScript strings, String data type, character literals, template literals, raw strings, string manipulation, interpolation, JavaScript guide, web development, programming, JavaScript syntax",
        "meta_title": "JavaScript Strings: Template Literals, Raw Strings and Manipulation",
    
        "title": "Strings in JavaScript"
    },
    {
        "slug": "fear_and_greed",
        "theme": "crypto",
    
        "meta_description": "The crypto Fear and Greed Index from alternative.me: what goes into the daily 0-100 number, how to read extreme fear and extreme greed, with a live chart and history.",
        "meta_keywords": "Fear and Greed Index, cryptocurrency trading, market sentiment, trading strategies, cryptocurrency investing, market analysis, emotional trading, crypto market indicators, real-time index value, alternative.me",
        "meta_title": "Understanding the Fear and Greed Index in Cryptocurrency Trading",
    
        "title": "Fear and Greed Index"
    },
    {
        "slug": "python_optimization",
        "theme": "python",

        "meta_description": "100 practical Python optimization tips covering profiling with cProfile and timeit, data structures, the memory model and leak detection, generators and data pipelines, strings and text, faster loops, dispatch tables, NumPy and Pandas performance, file management, SQLite tuning, JSON and CSV handling, and Python 3.14/3.15 features such as the free-threaded build and lazy imports, and deferred annotations.",
        "meta_keywords": "Python optimization, Python profiling, cProfile, timeit, Python data structures, list vs set vs dict, deque, tuple, array.array, NumPy arrays, Pandas optimization, DataFrame memory, vectorized operations, groupby, Parquet, Python file I/O, shutil.move, os.rename, os.replace, atomic file write, shutil.rmtree, onexc, gzip compression, SQLite optimization, WAL mode, PRAGMA, executemany, parameterized queries, CREATE INDEX, EXPLAIN QUERY PLAN, VACUUM, in-memory database, str.join, f-strings, re.compile, str.translate, enumerate, zip strict, any, all, bisect, insort, heapq, nlargest, recursion to iteration, unit test memory, dispatch table, if elif chain, json.dumps separators, custom JSONEncoder, csv.Sniffer, CSV dialect, DictReader, csv to json, ETL pipeline, asyncio, ProcessPoolExecutor, ThreadPoolExecutor, itertools.chain, statistics.fmean, datetime.fromisoformat, os.scandir, __slots__, dataclass slots, frozen dataclass, defaultdict, functools.cache, generators, list comprehension, Python memory model, reference counting, sys.getrefcount, map() with built-ins, gc.set_threshold, gc.disable, gc.get_objects, gc.get_referrers, tracemalloc, memory leak detection, memory_profiler, pympler, asizeof, deferred annotations, PEP 649, annotationlib, weakref, __del__, context manager, struct.Struct, upgrade Python version, free-threaded Python, PEP 779, python3.14t, PYTHON_GIL, sys._is_gil_enabled, lazy imports, PEP 810, PYTHON_LAZY_IMPORTS, Python 3.14 performance, Python 3.15 performance, Python performance, Python best practices",
        "meta_title": "Python Optimization Tips: Profiling, Pandas, File I/O & SQLite",

        "title": "Top 100 Python Optimization Tips and Tricks"
    },
    {
        "slug": "virtual_environment",
        "theme": "python",
    
        "meta_description": "Learn about Python virtual environments, how to create them for project isolation, and manage dependencies using the requirements.txt file. Keep your projects up-to-date and conflict-free with virtual environments, ensuring reliable operations",
        "meta_keywords": "Python, virtual environment, venv, project isolation, dependencies, requirements.txt, package management, Python projects, version conflicts, dependency management, collaboration",
        "meta_title": "Python Virtual Environments: Isolate Projects & Manage Dependencies",
    
        "title": "How to create a Virtual Environment in Python",
        "alternates": {
            "de": {
                "meta_description": "Erfahren Sie mehr über Python-Virtualumgebungen, wie Sie sie zur Projektabgrenzung erstellen und Abhängigkeiten mithilfe der requirements.txt-Datei verwalten können. Halten Sie Ihre Projekte mit virtuellen Umgebungen auf dem neuesten Stand und frei von Konflikten, um eine zuverlässige Funktionsweise sicherzustellen",
                "meta_keywords": "Python, virtuelle Umgebung, venv, Projektabgrenzung, Abhängigkeiten, requirements.txt, Paketverwaltung, Python-Projekte, Versionskonflikte, Abhängigkeitsverwaltung, Zusammenarbeit",
                "meta_title": "Python Virtuelle Umgebungen: Projekte isolieren und Abhängigkeiten verwalten",
            
                "title": "Wie erstelle ich eine virtuelle Umgebung in Python",
            }
        }
    },
    {
        "slug": "10_kopiyok_2013",
        "theme": "coins",

        "meta_description": "Explore a 3D model of a 10 kopiyok coin from 2013, Ukraine. Get a detailed view of the coin's design and features",
        "meta_keywords": "10 kopiyok, 2013, Ukraine, coin, 3D model, numismatics",
        "meta_title": "10 kopiyok 2013, Ukraine, 3D View",
    
        "title": "10 kopiyok 2013, Ukraine, 3D View",

        "script_module": true
    },
    {
        "slug": "5_francs_1940",
        "theme": "coins",

        "meta_description": "Explore a virtual 3D model of the historical 5 francs coin from 1940, France. Immerse yourself in the world of numismatics, examining every detail and angle of this coin, which is a significant artifact of French history",
        "meta_keywords": "3D model, 5 francs coin, 1940, France, numismatics, virtual coin study, numismatic item, coin visualization, web coin gallery, historical coin, numismatic collection",
        "meta_title": "5 francs 1940, France, 3D View",
    
        "title": "5 francs 1940, France, 3D View",

        "script_module": true
    },
    {
        "slug": "1_pfennig_1997",
        "theme": "coins",

        "meta_description": "Explore a 3D model of a 1 pfennig coin from 1997, Germany. Get a detailed view of the coin's design and features",
        "meta_keywords": "1 pfennig, 1997, Germany, coin, 3D model, numismatics",
        "meta_title": "1 pfennig 1997, Germany, 3D View",
    
        "title": "1 pfennig 1997, Germany, 3D View",

        "script_module": true
    },
    {
        "slug": "random_walk_animation",
        "theme": "math",

        "meta_description": "A random walk is the running total of coin flips. Formulas for E[S_n] and Var(S_n), why the distance grows as √n, with an interactive chart.",
        "meta_keywords": "random walk, simple symmetric random walk, drunkard's walk, stochastic process, coin flip, running total, mean, variance, expected value, square root of n, biased random walk, drift, probability, Karl Pearson, random walk animation",
        "meta_title": "Random Walk: Definition, Formulas and Interactive Animation",

        "title": "Random Walk",

        "script_module": true
    },
    {
        "slug": "complex_numbers",
        "theme": "math",

        "meta_description": "Comprehensive guide to complex numbers: from imaginary unit i and complex plane to advanced operations. Learn algebraic, trigonometric, and exponential forms, Euler's formula, De Moivre's formula, and extracting roots with interactive D3.js visualizations.",
        "meta_keywords": "complex numbers, imaginary unit i, complex plane, Euler's formula, De Moivre's formula, trigonometric form, exponential form, complex number operations, polar coordinates, extracting roots, interactive visualization, real part, imaginary part, modulus, argument",
        "meta_title": "Complex Numbers: Complete Guide with Interactive Visualizations | Euler's Formula & De Moivre's Formula",

        "title": "Complex Numbers: An Introduction",

        "script_module": true
    },
    {
        "slug": "schaums_calculus_ayres_1990",
        "theme": "books",

        "meta_description": "Complete table of contents of Schaum's Outline of Calculus (Ayres & Mendelson, 3rd ed., 1990) — all 76 chapters, book facts, and where to read or borrow the book.",
        "meta_keywords": "Schaum's Outline of Calculus, differential and integral calculus, Frank Ayres, Elliott Mendelson, 3rd edition 1990, table of contents, ISBN 0070026629, Schaum's Outline Series, calculus solved problems, calculus book, read online, borrow, Internet Archive",
        "meta_title": "Schaum's Outline of Calculus (Ayres & Mendelson, 3rd ed. 1990): Complete Table of Contents",

        "title": "Schaum's Outline of Calculus, 3rd Edition (1990)"
    },
];

const alternatePages = {
    "de": []
};



for(let i=0; i<pages.length; i++){

    // Compile template.pug, and render a set of data
    content = pug.renderFile('src/templates/'+pages[i]['slug']+'.pug', {
        pages,
        index: i
    });

    fs.writeFile(pages[i]['slug']+'.html', content, function(){});

    if( pages[i].hasOwnProperty('alternates')){
        for (let alternate in pages[i]['alternates']) {
            alternatePages[alternate].push( Object.assign({
                "slug": pages[i]['slug'],
                "theme": pages[i]['theme'],
            }, pages[i]['alternates'][alternate]) );
        }
    }
}

for(let i=0; i<alternatePages['de'].length; i++){
    const alternate = 'de';
    // Compile template.pug, and render a set of data
    content = pug.renderFile('src/templates/'+alternate+'/'+alternatePages[alternate][i]['slug']+'.pug', {
        pages: alternatePages[alternate],
        index: i
    });
    
    fs.writeFile(alternate+'/'+alternatePages[alternate][i]['slug']+'.html', content, function(){});
}

// Standalone donate page (noindex, not part of pages navigation)
content = pug.renderFile('src/templates/donate.pug');

fs.writeFile('donate.html', content, function(){});


// llms.txt — LLM/agent-friendly index of the site (see https://llmstxt.org)
const SITE_URL = 'https://byte.noscript.workers.dev';

// theme -> human-readable category, in display order (mirrors index.html)
const llmsCategories = [
    { label: 'Interactive Math', themes: ['vectors', 'math'] },
    { label: 'Math Books',        themes: ['books'] },
    { label: 'Linux',            themes: ['linux'] },
    { label: 'Geo Guessing',     themes: ['geoguessing'] },
    { label: 'JavaScript',       themes: ['javascript'] },
    { label: 'Python',           themes: ['python'] },
    { label: '3D Coins',         themes: ['coins'] },
    { label: 'Crypto',           themes: ['crypto'] },
];

function buildLlmsTxt() {
    const lines = [];

    lines.push('# byte.noscript.workers.dev');
    lines.push('');
    lines.push('> Personal technical site with concise, interactive articles and tools on programming (JavaScript, Python), Linux, math and vectors, cryptocurrency, GeoGuessing, and 3D coin models.');
    lines.push('');
    lines.push('Every page below is a standalone HTML article or interactive demo. Primary language is English; a German translation of some pages is available under /de/.');
    lines.push('');

    for (const category of llmsCategories) {
        const categoryPages = pages.filter(page => category.themes.includes(page.theme));
        if (categoryPages.length === 0) {
            continue;
        }

        lines.push('## ' + category.label);
        lines.push('');
        for (const page of categoryPages) {
            lines.push(`- [${page.title}](${SITE_URL}/${page.slug}.html): ${page.meta_description}`);
        }
        lines.push('');
    }

    return lines.join('\n').replace(/\n+$/, '') + '\n';
}

fs.writeFile('llms.txt', buildLlmsTxt(), function(){});


