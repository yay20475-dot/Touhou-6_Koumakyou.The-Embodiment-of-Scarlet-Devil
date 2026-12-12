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
			var speed = layer === 0 ? 0.14 : 0.0875;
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
	STORY.timeout(function(d, n) {
		if (from.is_dying || STORY.state.s !== currentState) return true;
		var pos = {
			data: {
				x: from.data.x + random(-100, 100),
				y: from.data.y + random(-100, 100),
			}
		};
		range(1, 0, 1 / 64, function(f) {
			var obj = newDannmaku(pos, null, 0, f * PI2, 0.13125, 0, {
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
				{ t: 200, fn: flandrePattern1, args: [1320] },
			]),
		},
		{
			duration: 60000,
			pathnodes: ieach(range(15), function(i, j, d) {
				d.push({ t: 3500, fx: random(0.25, 0.75), fy: random(0.18, 0.3) });
			}, [
				{ v: 0.18 },
				{ fx: 0.5, fy: 0.25 },
				{ t: 200, fn: flandrePattern1, args: [660] },
			]),
		},
		{
			scname: RES.st_stgex_sc1,
			duration: 99000,
			pathnodes: ieach(range(20), function(i, j, d) {
				d.push({ t: 3500, fx: random(0.25, 0.75), fy: random(0.18, 0.3) });
			}, [
				{ v: 0.18 },
				{ fx: 0.5, fy: 0.25 },
				{ t: 200, fn: flandrePattern3 },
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
