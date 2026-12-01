class TemperatureSensor:
    def __init__(self, oven):
        self.oven = oven

    def read(self):
        return self.oven.temperature