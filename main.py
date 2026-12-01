from plc import PLC
from oven import VirtualOven
from sensor import TemperatureSensor
from controler import run_controller
from threading import Thread

plc = PLC(32, 200)
oven = VirtualOven(32)
sensor = TemperatureSensor(oven)
thread = Thread(target=run_controller, args=(plc, oven, sensor), daemon=True)
thread.start()