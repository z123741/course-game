extends CharacterBody2D
## 像素风角色控制器：左右移动、跳跃、按状态切帧。
## 精灵表是 6 帧一行（32x32）：0-1 待机呼吸，2-5 行走循环。

const SPEED := 72.0
const ACCELERATION := 720.0
const FRICTION := 900.0
const JUMP_VELOCITY := -190.0
const GRAVITY := 720.0

const IDLE_FRAMES := [0, 1]
const WALK_FRAMES := [2, 3, 4, 5]
const IDLE_FPS := 2.0
const WALK_FPS := 8.0
const AIR_FRAME := 3

@onready var _sprite: Sprite2D = $Sprite

var _anim_time := 0.0
var _facing := 1


func _physics_process(delta: float) -> void:
	if not is_on_floor():
		velocity.y += GRAVITY * delta
	if is_on_floor() and _jump_pressed():
		velocity.y = JUMP_VELOCITY

	var direction := _move_axis()
	if is_zero_approx(direction):
		velocity.x = move_toward(velocity.x, 0.0, FRICTION * delta)
	else:
		velocity.x = move_toward(velocity.x, direction * SPEED, ACCELERATION * delta)
		_facing = 1 if direction > 0.0 else -1

	move_and_slide()
	_animate(delta)


func _move_axis() -> float:
	var axis := Input.get_axis("ui_left", "ui_right")
	if Input.is_key_pressed(KEY_A):
		axis -= 1.0
	if Input.is_key_pressed(KEY_D):
		axis += 1.0
	return clampf(axis, -1.0, 1.0)


func _jump_pressed() -> bool:
	return Input.is_action_just_pressed("ui_accept") or Input.is_key_pressed(KEY_W)


func _animate(delta: float) -> void:
	_sprite.flip_h = _facing < 0
	_anim_time += delta

	if not is_on_floor():
		_sprite.frame = AIR_FRAME
		return

	if absf(velocity.x) < 4.0:
		_sprite.frame = IDLE_FRAMES[int(_anim_time * IDLE_FPS) % IDLE_FRAMES.size()]
	else:
		_sprite.frame = WALK_FRAMES[int(_anim_time * WALK_FPS) % WALK_FRAMES.size()]
