# Power

Power is solar power planner. and is hosted at https://thetrav.github.io/power

# How to start Locally

npm run dev

# Workflow

1. Upload a CSV containing your usage

## What should the usage report look like?

https://www.energyaustralia.com.au/resources/PDFs/User%20Guide_v3.pdf

- one row per day
- one column per 30 minute increment of kwh usage
- Leading two columns are record type and date YYYYMMDD
- only record type 300 is processed
- columns after the 48 data samples are ignored
