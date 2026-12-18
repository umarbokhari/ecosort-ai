# EcoSort AI — Evaluation Results

- **Date:** 2026-12-18T15:30:45.212Z
- **Model:** `gemini-3.5-flash-lite`
- **Images Tested:** 32
- **Overall Accuracy:** **50.0%** (16/32)
- **Low-Confidence (< 60%) Cases:** 11

## Per-Category Accuracy

| Category | Tested | Correct | Accuracy |
| --- | ---: | ---: | ---: |
| plastic | 4 | 3 | 75.0% |
| paper | 8 | 3 | 37.5% |
| glass | 4 | 4 | 100.0% |
| metal | 4 | 2 | 50.0% |
| organic | 4 | 3 | 75.0% |
| ewaste | 4 | 1 | 25.0% |
| general | 4 | 0 | 0.0% |

## Failure List (16)

| ID | Description | Expected | Predicted | Confidence | Error |
| --- | --- | --- | --- | ---: | --- |
| EV-01 | Battery #1 (row 0, indu22/Waste_classification) | ewaste | hazardous | 98% | - |
| EV-02 | Battery #2 (row 1, indu22/Waste_classification) | ewaste | hazardous | 98% | - |
| EV-03 | Battery #3 (row 2, indu22/Waste_classification) | ewaste | ERROR | 0% | {"error":{"code":503,"message":"This model is currently experiencing high demand. Spikes in demand are usually temporary. Please try again later.","status":"UNAVAILABLE"}} |
| EV-07 | Biological #3 (row 102, indu22/Waste_classification) | organic | ERROR | 0% | {"error":{"code":503,"message":"This model is currently experiencing high demand. Spikes in demand are usually temporary. Please try again later.","status":"UNAVAILABLE"}} |
| EV-09 | Cardboard #1 (row 214, indu22/Waste_classification) | paper | ERROR | 0% | {"error":{"code":503,"message":"This model is currently experiencing high demand. Spikes in demand are usually temporary. Please try again later.","status":"UNAVAILABLE"}} |
| EV-10 | Cardboard #2 (row 215, indu22/Waste_classification) | paper | ERROR | 0% | {"error":{"code":503,"message":"This model is currently experiencing high demand. Spikes in demand are usually temporary. Please try again later.","status":"UNAVAILABLE"}} |
| EV-11 | Cardboard #3 (row 216, indu22/Waste_classification) | paper | ERROR | 0% | {"error":{"code":503,"message":"This model is currently experiencing high demand. Spikes in demand are usually temporary. Please try again later.","status":"UNAVAILABLE"}} |
| EV-12 | Cardboard #4 (row 217, indu22/Waste_classification) | paper | ERROR | 0% | {"error":{"code":503,"message":"This model is currently experiencing high demand. Spikes in demand are usually temporary. Please try again later.","status":"UNAVAILABLE"}} |
| EV-17 | Metal #1 (row 500, indu22/Waste_classification) | metal | ERROR | 0% | {"error":{"code":503,"message":"This model is currently experiencing high demand. Spikes in demand are usually temporary. Please try again later.","status":"UNAVAILABLE"}} |
| EV-19 | Metal #3 (row 520, indu22/Waste_classification) | metal | ERROR | 0% | {"error":{"code":503,"message":"This model is currently experiencing high demand. Spikes in demand are usually temporary. Please try again later.","status":"UNAVAILABLE"}} |
| EV-22 | Paper #2 (row 613, indu22/Waste_classification) | paper | ERROR | 0% | {"error":{"code":503,"message":"This model is currently experiencing high demand. Spikes in demand are usually temporary. Please try again later.","status":"UNAVAILABLE"}} |
| EV-27 | Plastic #3 (row 706, indu22/Waste_classification) | plastic | ERROR | 0% | {"error":{"code":503,"message":"This model is currently experiencing high demand. Spikes in demand are usually temporary. Please try again later.","status":"UNAVAILABLE"}} |
| EV-29 | Trash #1 (row 918, indu22/Waste_classification) | general | hazardous | 95% | - |
| EV-30 | Trash #2 (row 919, indu22/Waste_classification) | general | hazardous | 95% | - |
| EV-31 | Trash #3 (row 920, indu22/Waste_classification) | general | hazardous | 95% | - |
| EV-32 | Trash #4 (row 921, indu22/Waste_classification) | general | ERROR | 0% | {"error":{"code":503,"message":"This model is currently experiencing high demand. Spikes in demand are usually temporary. Please try again later.","status":"UNAVAILABLE"}} |
