extends Node2D
## 角色演示场景：像素风角色站在地面上，可以左右走、跳。
## 操作：A / D 或 ← / → 移动，空格 / W / ↑ 跳跃，Esc 退出。
## 这个场景只是"看效果"，游戏逻辑写在 scripts/gameplay/player_controller.gd 里。


func _unhandled_input(event: InputEvent) -> void:
	if event is InputEventKey and event.pressed and not event.echo:
		if event.keycode == KEY_ESCAPE:
			get_tree().quit()
