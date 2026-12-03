#!/bin/bash
# Runs once, when the InfluxDB volume is created for the first time.
set -euo pipefail

influx write --bucket satellite --org "$DOCKER_INFLUXDB_INIT_ORG" --precision ns --compression gzip --file /demo/satellite.lp.gz
influx write --bucket satellite --org "$DOCKER_INFLUXDB_INIT_ORG" --precision ns --compression gzip --file /demo/attitude.lp.gz
