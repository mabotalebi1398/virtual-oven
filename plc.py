class PLC:
    def __init__(self, temperature, target_temperature):
        self.reseted_alarm = False
        self.alarm = False
        self.heater = False
        self.temperature = temperature
        self.target_temperature = target_temperature

    def control_alarm(self):
        if self.reseted_alarm:
            self.alarm = False
        else:
            if self.temperature > self.target_temperature:
                self.alarm =  True
            else:
                self.alarm = False
        return self.alarm

    def control_heater(self):
        if self.temperature < self.target_temperature:
            self.heater = True
        else:
            self.heater = False
        return self.heater

    def reset_alarm(self):
        self.reseted_alarm = True
        self.alarm = False

    def scan(self):
        self.control_heater()
        self.control_alarm()