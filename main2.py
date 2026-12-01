import paho.mqtt.client as mqtt

client = mqtt.Client()

client.connect("localhost", 1883)

client.publish("oven/temperature", 25)
client.disconnect()