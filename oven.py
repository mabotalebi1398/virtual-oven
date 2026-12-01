from random import randint
class VirtualOven:
    def __init__(self, temperature):
        self.temperature = temperature

    def update(self, heater):
        if heater:
            self.temperature += randint(1, 7)
        else:
            self.temperature -= 1