function flandreBatOnBomb(from) {
	var currentState = STORY.state.s;
	var wasBombing = false;
	if (!from.frames_old) from.frames_old = from.frames;

	STORY.timeout(function() {
		if (from.is_dying || STORY.state.s !== currentState) {
			if (wasBombing && from.frames_old) {
				from.is_invinc = false;
				UTIL.addFrameAnim(from, from.frames_old);
			}
			return true;
		}
		var pl = UTIL.getOneAlive('Player');
		var isBombing = !!(pl && pl.is_bomb > 0);

		if (isBombing && !wasBombing) {
			wasBombing = true;
			from.is_invinc = true;
			UTIL.addFrameAnim(from, RES.frames.Bat);
		} else if (!isBombing && wasBombing) {
			wasBombing = false;
			from.is_invinc = false;
			UTIL.addFrameAnim(from, from.frames_old);
		}
	}, 50, null, 2000);
}

function flandrePattern1(from, interval) {
	var currentState = STORY.state.s;
	var rotAngle = 0;
	STORY.timeout(function(d, n) {
		if (from.is_dying || STORY.state.s !== currentState) return true;
		rotAngle += 1;
		var count = 64;
		array(2, function(layer) {
			var speed = layer === 0 ? 0.028 : 0.0175;
			var dir = layer === 0 ? 1 : -1;
			range(1, 0, 1 / count, function(f) {
				newDannmaku(from, null, 0, f * PI2 + (layer * 0.02) + (rotAngle * dir), speed, 0, {
					r: 3,
					color: 'r',
					tama: 'LongA',
				});
			});
		});
		RES.se_tan00.replay();
	}, interval || 660, null, 1000);
}

function flandrePattern3(from) {
	flandreBatOnBomb(from);
	var currentState = STORY.state.s;
	var spiralAngle = 0;
	var frame = 0;

	function fireRing(gapCenterAngle, dir) {
		var count = 28;
		var gapHalf = 0.35 * PI;
		var ringBase = gapCenterAngle + (0.25 * dir);
		range(1, 0, 1 / count, function(f) {
			var angle = ringBase + f * PI2;
			var diff = Math.atan2(Math.sin(angle - ringBase), Math.cos(angle - ringBase));
			if (Math.abs(diff) > gapHalf) {
				newDannmaku(from, null, 0, angle, 0.11, 0, {
					color: 'r',
					tama: 'TamaB',
				});
				newDannmaku(from, null, 0, angle, 0.145, 0, {
					color: 'r',
					tama: 'TamaB',
				});
				newDannmaku(from, null, 0, angle, 0.18, 0, {
					color: 'r',
					tama: 'TamaB',
				});
			}
		});
		RES.se_tan02.replay();
	}

	function step() {
		if (from.is_dying || STORY.state.s !== currentState) return;
		if (!window.GAME || GAME.state === GAME.states.RUNNING) {
			var cycleIndex = Math.floor(frame / 360);
			var cycleFrame = frame % 360;
			var dir = (cycleIndex % 2 === 0) ? 1 : -1;

			if (cycleFrame < 300) {
				spiralAngle += 0.16 * dir;
				if (cycleFrame % 1 === 0) {
					var shotIdx = Math.floor(cycleFrame / 2);
					var modIdx = shotIdx % 16;
					if (modIdx === 14) {
						fireRing(spiralAngle + 0.16 * dir, dir);
					}
					if (modIdx < 14) {
						array(4, function(i) {
							var offset = (i - 1.5) * 9;
							var spawnAngle = spiralAngle + (offset >= 0 ? PI / 2 : -PI / 2);
							newDannmaku(from, null, Math.abs(offset), spawnAngle, 0.16, spiralAngle - spawnAngle, {
								r: 3,
								color: 'y',
								tama: 'LongA',
							});
						});
						if (shotIdx % 2 === 0) RES.se_tan00.replay();
					}
				}
			}
			frame++;
		}
		requestAnimationFrame(step);
	}
	requestAnimationFrame(step);
}

function flandrePattern4(from) {
	flandreBatOnBomb(from);
	var currentState = STORY.state.s;
	STORY.timeout(function(d, n) {
		if (from.is_dying || STORY.state.s !== currentState) return true;
		var pos = {
			data: {
				x: from.data.x + random(-100, 100),
				y: from.data.y + random(-100, 100),
			}
		};
		range(1, 0, 1 / 64, function(f) {
			var obj = newDannmaku(pos, null, 0, f * PI2, 0.175, 0, {
				r: 3,
				color: 'b',
				tama: 'LongA',
			});
			var baseRun = obj.runCircle;
			obj.runCircle = function(dt, d) {
				if (baseRun) baseRun.call(this, dt, d);
				if (d.x < GAME.rect.l) {
					d.x = GAME.rect.l;
					d.vx = Math.abs(d.vx);
				} else if (d.x > GAME.rect.r) {
					d.x = GAME.rect.r;
					d.vx = -Math.abs(d.vx);
				}
				if (d.y < GAME.rect.t) {
					d.y = GAME.rect.t;
					d.vy = Math.abs(d.vy);
				}
			};
		});
		RES.se_tan02.replay();
	}, 660, null, 1000);
}

function newStageEx(difficulty, next) {
	var stage = {};
	stage.hook = newStgHook();
	stage.init = newStgSecInit('bossStart', {
		bgelem: $('.bg-stg6'),
		bganim: window.newStg6BgAnim,
	});
	newStgSecsFromList(stage, [
		{
			boss: 'flandre',
			name: 'bossStart',
			pathnodes: [
				{ fx: 0.5, fy: 0.0, v: 0.25 },
				{ fx: 0.5, fy: 0.25 },
			],
			duration: 600,
			no_countdown: true,
			invinc: true,
			disable_fire: true,
		},
		{
			duration: 60000,
			bgm: RES.bgm_stg6b || RES.bgm_stg1b,
			pathnodes: ieach(range(15), function(i, j, d) {
				d.push({ t: 4000, fx: random(0.25, 0.75), fy: random(0.18, 0.3) });
			}, [
				{ v: 0.15 },
				{ fx: 0.5, fy: 0.25 },
				{ t: 200, fn: flandrePattern1, args: [660] },
			]),
		},
		{
			duration: 60000,
			pathnodes: ieach(range(15), function(i, j, d) {
				d.push({ t: 3500, fx: random(0.25, 0.75), fy: random(0.18, 0.3) });
			}, [
				{ v: 0.18 },
				{ fx: 0.5, fy: 0.25 },
				{ t: 200, fn: flandrePattern1, args: [330] },
			]),
		},
		{
			scname: RES.st_stgex_sc1,
			duration: 99000,
			pathnodes: [
				{ v: 0.2 },
				{ t: NaN, fx: 0.5, fy: 0.5 },
				{ fn: flandrePattern3 },
			],
		},
		{
			scname: RES.st_stgex_sc2,
			duration: 99000,
			pathnodes: ieach(range(20), function(i, j, d) {
				d.push({ t: 3500, fx: random(0.25, 0.75), fy: random(0.18, 0.3) });
			}, [
				{ v: 0.18 },
				{ fx: 0.5, fy: 0.25 },
				{ t: 200, fn: flandrePattern4 },
			]),
			next: 'bossKill',
		},
	], newStgSecBoss, 'boss');
	newStgSecsFromList(stage, [
		{ name: 'bossKill', next: 'score' },
	], newStgSecBossKill, 'bossKill');
	stage.score = newStgSecScore('ended');
	stage.ended = newStgSecOver();
	return stage;
}
