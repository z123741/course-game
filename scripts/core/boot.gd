extends Node2D
## 启动自检：确认项目能跑、版本一致、路径正确。
## 看到输出面板打印 "环境 OK" 就说明这台电脑配好了，可以开始写玩法。


func _ready() -> void:
	var info := Engine.get_version_info()
	print("==================== 环境 OK ====================")
	print("Godot 版本: ", info.string)
	print("运行平台: ", OS.get_name())
	print("项目目录: ", ProjectSettings.globalize_path("res://"))
	print("主场景: ", get_tree().current_scene.name)
	print("=================================================")
