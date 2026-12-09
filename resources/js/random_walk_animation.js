class PAGE_APP {
    // Constructor
    constructor() {

        this.options = {
            elID: 'svg_chart',
            aspectRatio: 16/9,
            lineWidth: 2.5,         // path segment width; the point diameter matches it
            startDelay: 500,        // ms before the first step
            stepDuration: 900,      // one tween per step: line drawing + domain rescaling
            stepDelay: 100,         // pause after the step animation
            initialXDomain: [0, 10],
            initialYDomain: [-5, 5],
            margins: {
                top: 10,
                right: 10,
                bottom: 10,
                left: 30,
            },
            breakpoints: {
                extraSmall: 576
            }
        };

        this.calculations = {
            windowWidth: null,
            svgWidth: null,
            svgHeight: null,
            mainGroupWidth: null,
            mainGroupHeight: null,
        };

        this.randomWalk = {
            points: [{ x: 0, y: 0 }],   // history of visited points
            step: 0,                     // current step number
            y: 0,                        // current position
            pUp: 0.5,                    // probability of moving up (0..1)
            paused: false,
            busy: false,                 // a step animation is in progress
            runId: 0,                    // token: invalidates stale callbacks after reset
            timer: null
        };

        this.el = null;

        this.svg = null;
        this.mainGroup = null;
        this.walkGroup = null;           // line segments of the walk
        this.pointGroup = null;          // current point marker
        this.scaleX = null;
        this.scaleY = null;
        this.axisXGroup = null;
        this.axisYGroup = null;
        this.axisX = null;
        this.axisY = null;
        this.fullscreenButton = null;

        this.init();

    } // end constructor

    init(){
        this.calculations.windowWidth = window.innerWidth;

        if(this.calculations.windowWidth < this.options.breakpoints.extraSmall){
            this.options.aspectRatio = 4/3;
        }

        this.el = document.getElementById(this.options.elID);

        this.calculations.svgWidth = Math.floor( this.el.clientWidth - 1 );
        this.calculations.svgHeight = Math.floor( this.calculations.svgWidth / this.options.aspectRatio );

        this.calculations.mainGroupWidth = this.calculations.svgWidth - this.options.margins.left - this.options.margins.right;
        this.calculations.mainGroupHeight = this.calculations.svgHeight - this.options.margins.top - this.options.margins.bottom;

        this.svg = d3.select(this.el)
                .append("svg")
                .attr('xmlns', 'http://www.w3.org/2000/svg')
                .attr("width", this.calculations.svgWidth)
                .attr("height", this.calculations.svgHeight)
                .attr("viewBox", "0 0 " + this.calculations.svgWidth + " " + this.calculations.svgHeight);

        this.mainGroup = this.svg.append('g')
            .attr('transform', 'translate(' + this.options.margins.left + ',' + this.options.margins.top + ')');

        this.walkGroup = this.mainGroup.append('g');
        this.pointGroup = this.mainGroup.append('g');

        this.scaleY = d3.scaleLinear()
                        .domain(this.options.initialYDomain.slice())
                        .range([ this.calculations.mainGroupHeight, 0]);

        this.scaleX = d3.scaleLinear()
                        .domain(this.options.initialXDomain.slice())
                        .range([0, this.calculations.mainGroupWidth ]);

        this.initEvents();

        this.initFullscreen();

        this.drawAxes();

        this.updateStatus();

        // starting point (0, 0), neutral color
        this.placePoint(0, 0, null);

        // the animation starts on page load
        this.startAnimation();

    } // end init()

    initEvents() {

        const pUpRange = document.getElementById('p_up_range');

        if(pUpRange){
            this.randomWalk.pUp = parseFloat(pUpRange.value);

            pUpRange.addEventListener('input', () => {
                this.randomWalk.pUp = parseFloat(pUpRange.value);
                this.updateProbabilityValue();
                this.updateStatsTable();
            });
        }

        const pauseButton = document.getElementById('rw_pause');

        if(pauseButton){
            pauseButton.addEventListener('click', () => {
                this.togglePause();
            });
        }

        const resetButton = document.getElementById('rw_reset');

        if(resetButton){
            resetButton.addEventListener('click', () => {
                this.reset();
            });
        }

        this.updateProbabilityValue();

    } // end initEvents()

    initFullscreen() {

        this.fullscreenButton = document.getElementById('fullscreen-button');

        if(this.fullscreenButton){
            this.fullscreenButton.addEventListener('click', (event) => this.toggleFullscreen(event));
            this.setFullscreenBtnTo('fullscreen');
        }

        document.addEventListener('fullscreenchange', (event) => this.handleFullscreenChange(event));
        document.addEventListener('mozfullscreenchange', (event) => this.handleFullscreenChange(event));
        document.addEventListener('webkitfullscreenchange', (event) => this.handleFullscreenChange(event));
        document.addEventListener('msfullscreenchange', (event) => this.handleFullscreenChange(event));

        // window resize / orientation change re-lays out the chart as well
        window.addEventListener('resize', () => this.resizeChart());

    } // end initFullscreen()

    toggleFullscreen(event) {

        if( ! this.isFullscreen() ){
            if(this.el.requestFullscreen){
                this.el.requestFullscreen();
            } else if(this.el.mozRequestFullScreen){
                this.el.mozRequestFullScreen();
            } else if(this.el.webkitRequestFullscreen){
                this.el.webkitRequestFullscreen();
            } else if(this.el.msRequestFullscreen){
                this.el.msRequestFullscreen();
            }
        } else {
            if(document.exitFullscreen){
                document.exitFullscreen();
            } else if(document.mozCancelFullScreen){
                document.mozCancelFullScreen();
            } else if(document.webkitExitFullscreen){
                document.webkitExitFullscreen();
            } else if(document.msExitFullscreen){
                document.msExitFullscreen();
            }
        }

    } // end toggleFullscreen()

    isFullscreen() {
        return !!document.fullscreenElement ||
               !!document.mozFullScreenElement ||
               !!document.webkitFullscreenElement ||
               !!document.msFullscreenElement;
    } // end isFullscreen()

    handleFullscreenChange(event) {

        if( this.isFullscreen() ){
            this.setFullscreenBtnTo('normal');
        } else {
            this.setFullscreenBtnTo('fullscreen');
        }

        // rebuild the chart for the new canvas size
        // (fullscreen: the whole viewport, normal: the column width)
        this.resizeChart();

    } // end handleFullscreenChange()

    resizeChart() {

        const newWidth = Math.floor( this.el.clientWidth - 1 );

        const newHeight = this.isFullscreen()
            ? Math.floor( this.el.clientHeight )
            : Math.floor( newWidth / this.options.aspectRatio );

        if(newWidth === this.calculations.svgWidth && newHeight === this.calculations.svgHeight){
            return;
        }

        this.calculations.svgWidth = newWidth;
        this.calculations.svgHeight = newHeight;

        this.calculations.mainGroupWidth = this.calculations.svgWidth - this.options.margins.left - this.options.margins.right;
        this.calculations.mainGroupHeight = this.calculations.svgHeight - this.options.margins.top - this.options.margins.bottom;

        this.svg
            .attr("width", this.calculations.svgWidth)
            .attr("height", this.calculations.svgHeight)
            .attr("viewBox", "0 0 " + this.calculations.svgWidth + " " + this.calculations.svgHeight);

        this.scaleX.range([0, this.calculations.mainGroupWidth]);
        this.scaleY.range([ this.calculations.mainGroupHeight, 0]);

        this.updateAxes();
        this.renderFrame();

    } // end resizeChart()

    setFullscreenBtnTo(mode) {

        if( ! this.fullscreenButton ){
            return;
        }

        this.fullscreenButton.title = ('normal' === mode) ? 'Exit fullscreen' : 'Fullscreen';

        switch(mode){
            case 'fullscreen':
                this.fullscreenButton.innerHTML = `<svg height="40px" width="40px" version="1.1" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" xml:space="preserve">
                    <g stroke-width="0"></g>
                    <g stroke-linecap="round" stroke-linejoin="round"></g>
                    <g>
                        <g>
                            <path d="M192,64H32C14.328,64,0,78.328,0,96v96c0,17.672,14.328,32,32,32s32-14.328,32-32v-64h128c17.672,0,32-14.328,32-32 S209.672,64,192,64z"></path>
                            <path d="M480,64H320c-17.672,0-32,14.328-32,32s14.328,32,32,32h128v64c0,17.672,14.328,32,32,32s32-14.328,32-32V96 C512,78.328,497.672,64,480,64z"></path>
                            <path d="M480,288c-17.672,0-32,14.328-32,32v64H320c-17.672,0-32,14.328-32,32s14.328,32,32,32h160c17.672,0,32-14.328,32-32v-96 C512,302.328,497.672,288,480,288z"></path>
                            <path d="M192,384H64v-64c0-17.672-14.328-32-32-32S0,302.328,0,320v96c0,17.672,14.328,32,32,32h160c17.672,0,32-14.328,32-32 S209.672,384,192,384z"></path>
                        </g>
                    </g>
                </svg>`;
            break;

            case 'normal':
                this.fullscreenButton.innerHTML = `<svg height="40px" width="40px" version="1.1" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" xml:space="preserve">
                    <g stroke-width="0"></g>
                    <g stroke-linecap="round" stroke-linejoin="round"></g>
                    <g>
                        <g>
                            <path d="M192,64c-17.672,0-32,14.328-32,32v64H32c-17.672,0-32,14.328-32,32s14.328,32,32,32h160c17.672,0,32-14.328,32-32V96 C224,78.328,209.672,64,192,64z"></path>
                            <path d="M320,224h160c17.672,0,32-14.328,32-32s-14.328-32-32-32H352V96c0-17.672-14.328-32-32-32s-32,14.328-32,32v96 C288,209.672,302.328,224,320,224z"></path>
                            <path d="M480,288H320c-17.672,0-32,14.328-32,32v96c0,17.672,14.328,32,32,32s32-14.328,32-32v-64h128c17.672,0,32-14.328,32-32 S497.672,288,480,288z"></path>
                            <path d="M192,288H32c-17.672,0-32,14.328-32,32s14.328,32,32,32h128v64c0,17.672,14.328,32,32,32s32-14.328,32-32v-96 C224,302.328,209.672,288,192,288z"></path>
                        </g>
                    </g>
                </svg>`;
            break;
        }

    } // end setFullscreenBtnTo()

    startAnimation() {

        const runId = this.randomWalk.runId;

        setTimeout(() => {
            if(runId !== this.randomWalk.runId || this.randomWalk.paused){
                return;
            }
            this.step();
        }, this.options.startDelay);

    } // end startAnimation()

    scheduleNextStep() {

        const runId = this.randomWalk.runId;

        this.randomWalk.timer = setTimeout(() => {
            if(runId !== this.randomWalk.runId){
                return;
            }
            this.step();
        }, this.options.stepDelay);

    } // end scheduleNextStep()

    step() {

        if(this.randomWalk.paused || this.randomWalk.busy){
            return;
        }

        this.randomWalk.busy = true;

        const runId = this.randomWalk.runId;

        // random value: true — move up, false — move down
        const up = Math.random() < this.randomWalk.pUp;

        const prev = {
            x: this.randomWalk.step,
            y: this.randomWalk.y
        };

        const next = {
            x: this.randomWalk.step + 1,
            y: this.randomWalk.y + (up ? 1 : -1)
        };

        // domains the chart must reach on this step
        // (applied smoothly inside the step tween, not instantly)
        const targets = this.computeTargetDomains(next);

        const interpolateXMax = d3.interpolateNumber(this.scaleX.domain()[1], targets.xDomain[1]);
        const interpolateYMin = d3.interpolateNumber(this.scaleY.domain()[0], targets.yDomain[0]);
        const interpolateYMax = d3.interpolateNumber(this.scaleY.domain()[1], targets.yDomain[1]);

        // new point (green — up, red — down), the previous one is removed
        this.placePoint(next.x, next.y, up);

        // blue line from the previous value to the new one
        const line = this.walkGroup.append('line')
            .attr('class', 'walk-line')
            .attr('stroke-width', this.options.lineWidth)
            .datum({ x1: prev.x, y1: prev.y, x2: next.x, y2: next.y, progress: 0 });

        this.renderFrame();

        // one tween per step: the line grows from the previous value to the
        // new one, and when the walk reaches the axis limits the domains are
        // interpolated in the same time — the chart zooms out smoothly,
        // without a jump
        line.transition()
            .duration(this.options.stepDuration)
            .tween('step', () => t => {
                if(runId !== this.randomWalk.runId){
                    return;
                }

                if(targets.changed){
                    this.scaleX.domain([0, interpolateXMax(t)]);
                    this.scaleY.domain([interpolateYMin(t), interpolateYMax(t)]);
                    this.updateAxes();
                }

                line.datum().progress = t;

                this.renderFrame();
            })
            .on('end', () => {
                if(runId !== this.randomWalk.runId){
                    return;
                }

                this.randomWalk.busy = false;

                // fix the exact final domains and pixel positions
                if(targets.changed){
                    this.scaleX.domain(targets.xDomain.slice());
                    this.scaleY.domain(targets.yDomain.slice());
                    this.updateAxes();
                }

                this.renderFrame();

                if(this.randomWalk.paused){
                    return;
                }

                // generate the next step after the animation is finished
                this.scheduleNextStep();
            });

        this.randomWalk.step = next.x;
        this.randomWalk.y = next.y;
        this.randomWalk.points.push({ x: next.x, y: next.y });

        this.updateStatus();

    } // end step()

    computeTargetDomains(next) {

        const xDomain = this.scaleX.domain();
        const yDomain = this.scaleY.domain();

        let maxX = xDomain[1];
        let minY = yDomain[0];
        let maxY = yDomain[1];

        // fit the x domain exactly to the number of steps
        if(next.x > maxX){
            maxX = next.x;
        }

        // expand the y domain with a padding of one unit when the walk reaches the limit
        if(next.y >= maxY){
            maxY = next.y + 1;
        }
        if(next.y <= minY){
            minY = next.y - 1;
        }

        return {
            changed: (maxX !== xDomain[1] || minY !== yDomain[0] || maxY !== yDomain[1]),
            xDomain: [xDomain[0], maxX],
            yDomain: [minY, maxY]
        };

    } // end computeTargetDomains()

    // Positions all elements from their data coordinates for the current
    // scale values. Runs on every frame of the step tween — O(number of
    // steps); if the walk grows very long (1000+ steps), frames can be
    // thinned out.
    renderFrame() {

        this.walkGroup.selectAll('line')
            .attr('x1', d => this.scaleX(d.x1))
            .attr('y1', d => this.scaleY(d.y1))
            .attr('x2', d => this.scaleX(d.x1 + (d.x2 - d.x1) * (d.progress === undefined ? 1 : d.progress)))
            .attr('y2', d => this.scaleY(d.y1 + (d.y2 - d.y1) * (d.progress === undefined ? 1 : d.progress)));

        this.pointGroup.select('circle')
            .attr('cx', d => this.scaleX(d.x))
            .attr('cy', d => this.scaleY(d.y));

    } // end renderFrame()

    placePoint(x, y, up) {

        // only one point on the chart — the previous one is removed
        this.pointGroup.selectAll('circle').remove();

        let className = 'walk-point';

        if(up === true){
            className += ' point-up';
        } else if(up === false){
            className += ' point-down';
        }

        // the point diameter matches the line width
        this.pointGroup.append('circle')
            .datum({ x: x, y: y })
            .attr('class', className)
            .attr('cx', this.scaleX(x))
            .attr('cy', this.scaleY(y))
            .attr('r', this.options.lineWidth / 2)
            .attr('opacity', 0)
            .transition()
            .duration(150)
            .attr('opacity', 1);

    } // end placePoint()

    togglePause() {

        this.randomWalk.paused = !this.randomWalk.paused;

        const button = document.getElementById('rw_pause');

        if(button){
            button.textContent = this.randomWalk.paused ? 'Resume' : 'Pause';
        }

        // resume: continue the loop if no step animation is in progress
        if(!this.randomWalk.paused && !this.randomWalk.busy){
            this.scheduleNextStep();
        }

    } // end togglePause()

    reset() {

        // invalidate pending timers and transition callbacks
        this.randomWalk.runId++;

        if(this.randomWalk.timer){
            clearTimeout(this.randomWalk.timer);
            this.randomWalk.timer = null;
        }

        this.randomWalk.busy = false;
        this.randomWalk.step = 0;
        this.randomWalk.y = 0;
        this.randomWalk.points = [{ x: 0, y: 0 }];

        // reset the probability slider to the middle value (0.5)
        const pUpRange = document.getElementById('p_up_range');

        if(pUpRange){
            pUpRange.value = '0.5';
            this.randomWalk.pUp = parseFloat(pUpRange.value);
            this.updateProbabilityValue();
        }

        this.updateStatus();

        // remove the path and the current point
        this.walkGroup.selectAll('line').remove();
        this.pointGroup.selectAll('circle').remove();

        // restore initial scales and axes
        this.scaleX.domain(this.options.initialXDomain.slice());
        this.scaleY.domain(this.options.initialYDomain.slice());
        this.updateAxes();

        this.placePoint(0, 0, null);

        this.startAnimation();

    } // end reset()

    updateStatus() {

        d3.select('#rw_step').text(this.randomWalk.step);
        d3.select('#rw_y').text(this.randomWalk.y);

        this.updateStatsTable();

    } // end updateStatus()

    // Theoretical statistics of one increment X_i and of the position S_n
    // (updates on every step and on every probability slider change):
    // E[X_i] = 2p - 1,  Var(X_i) = 4p(1-p),
    // E[S_n] = (2p-1)n, Var(S_n) = 4p(1-p)n
    updateStatsTable() {

        const p = this.randomWalk.pUp;
        const n = this.randomWalk.step;

        const meanX = 2 * p - 1;
        const varX = 4 * p * (1 - p);

        d3.select('#rw_stat_step').text(n);

        d3.select('#rw_x_mean').text(meanX.toFixed(2));
        d3.select('#rw_x_var').text(varX.toFixed(2));
        d3.select('#rw_x_std').text(Math.sqrt(varX).toFixed(2));

        d3.select('#rw_s_mean').text((meanX * n).toFixed(2));
        d3.select('#rw_s_var').text((varX * n).toFixed(2));
        d3.select('#rw_s_std').text(Math.sqrt(varX * n).toFixed(2));

    } // end updateStatsTable()

    updateProbabilityValue() {

        d3.select('#p_up_value').text(this.randomWalk.pUp.toFixed(2));

    } // end updateProbabilityValue()

    drawAxes() {

        this.axisXGroup = this.svg.append('g')
            .attr('class', 'axis-x');

        this.axisX = d3.axisBottom(this.scaleX)
            .tickFormat(x => Number.isInteger(x) ? x : "");

        this.axisYGroup = this.svg.append('g')
            .attr('class', 'axis-y');

        this.axisY = d3.axisLeft(this.scaleY)
            .tickFormat(y => (Number.isInteger(y) && y !== 0) ? y : "");

        this.updateAxes();

    } // end drawAxes()

    updateAxes() {

        this.axisXGroup
            .attr('transform', 'translate(' + this.options.margins.left + ',' + (this.scaleY(0) + this.options.margins.top) + ')');
        this.axisXGroup.call(this.axisX);

        this.axisXGroup.select(".domain")
            .attr("stroke","#AAAAAA")
            .attr("opacity","0.5");
        this.axisXGroup.selectAll(".tick line")
            .attr("stroke","#AAAAAA")
            .attr("opacity","0.5");
        this.axisXGroup.selectAll(".tick text")
            .attr("fill","#000000")
            .attr("opacity","0.5");

        this.axisYGroup
            .attr('transform', 'translate(' + (this.options.margins.left + this.scaleX(0)) + ',' + this.options.margins.top + ')');
        this.axisYGroup.call(this.axisY);

        this.axisYGroup.select(".domain")
            .attr("stroke","#AAAAAA")
            .attr("opacity","0.5");
        this.axisYGroup.selectAll(".tick line")
            .attr("stroke","#AAAAAA")
            .attr("opacity","0.5");
        this.axisYGroup.selectAll(".tick text")
            .attr("fill","#000000")
            .attr("opacity","0.5");

    } // end updateAxes()

} //end class

let APP = new PAGE_APP();
