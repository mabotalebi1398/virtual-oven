import time
import paho.mqtt.client as mqtt

client = mqtt.Client()
client.connect("localhost", 1883)

plc_alarm_status = True
def on_message(client, userdata, message):
    global plc_alarm_status
    print(f"📩 پیام دریافت شد روی تاپیک: {message.topic}")
    if message.topic == "oven/reset/alarm":
        plc_alarm_status = False

client.on_message = on_message
client.subscribe("oven/reset/alarm")
client.loop_start()

def run_controller(plc, oven, sensor):
    global plc_alarm_status
    while (True):
        plc.scan()
        oven.update(plc.heater)
        plc.temperature = sensor.read()
        if plc_alarm_status == False:
            plc.reset_alarm()
            plc_alarm_status = True

        client.publish("oven/temperature", plc.temperature)
        client.publish("oven/alarm", str(plc.alarm))
        client.publish("oven/heater", str(plc.heater))
        time.sleep(1)

client.disconnect()