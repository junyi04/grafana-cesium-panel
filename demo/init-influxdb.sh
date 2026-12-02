#!/bin/bash
# Runs once, when the InfluxDB volume is created for the first time.
set -euo pipefail

influx bucket create --name flight --org "$DOCKER_INFLUXDB_INIT_ORG"
influx write --bucket satellite --org "$DOCKER_INFLUXDB_INIT_ORG" --precision ns --file /demo/satellite.lp
influx write --bucket flight --org "$DOCKER_INFLUXDB_INIT_ORG" --precision ns --file /demo/flight.lp
