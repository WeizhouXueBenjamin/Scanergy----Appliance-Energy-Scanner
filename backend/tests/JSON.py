"""
from ocr/analysis
some fields will be null/None if not detected
{
  "voltage": { "volts": 230, "isAC": true },
  "appliance": { "model": "Toaster-1000", "dailyHours": 0.5 },
  "reading": { "watts": 1000, "amps": 4.35, "wattHoursPerDay": 500, "surgeFactor": 2.0, "powerFactor": 0.9 }
}

to data/savedata
some fields can be null: dailyHours, wattHoursPerDay, surgeFactor and powerFactor
they are filled in from DB defaults if not provided
there must be at least two of (watts, amps, voltage) to infer the third
{
  "voltage": { "voltageId": "uuid", "volts": 230, "isAC": true },
  "appliance": { "applianceId": "uuid", "model": "Toaster-1000", "dailyHours": 0.5 },
  "reading": { "avId": "uuid", "watts": 1000, "amps": 4.35, "wattHoursPerDay": 500, "surgeFactor": 2.0, "powerFactor": 0.9 }
}
"""
