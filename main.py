import joblib
from fastapi import FastAPI
from pydantic import BaseModel, Field
import pandas as pd
from typing import Literal
from fastapi.middleware.cors import CORSMiddleware

model = joblib.load('Mental_Health_Model.pkl')

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# creating pydantic model to validate the input data
class StudentData(BaseModel):
    Age: int = Field(..., gt=10, lt=100, description='Age of the student (between 10 and 100)')
    Gender: Literal['Male', 'Female']
    Country: str
    Academic_Level: Literal['Undergraduate', 'Graduate', 'High School']
    Most_Used_Platform: Literal['Facebook', 'LinkedIn', 'Instagram', 'Snapchat', 'Twitter','YouTube', 'TikTok', 'LINE', 'KakaoTalk', 'VKontakte', 'WhatsApp','WeChat']
    Purpose_Of_Use: Literal['Networking', 'Education', 'Entertainment', 'News']
    Avg_Daily_Usage_Hours: float = Field(..., gt=0, lt=24, description='Average daily usage hours (between 6 and 24)')
    Daily_Unlocks: int = Field(..., gt=0, description='Number of daily unlocks (between 0 and 100)')
    Study_Hours: float = Field(..., gt=0, lt=24, description='Study hours (between 0 and 24)')
    Physical_Activity_Hours: float = Field(..., gt=0, lt=24, description='Physical activity hours (between 0 and 24)')
    Sleep_Hours_Per_Night: float = Field(..., gt=0, lt=24, description='Sleep hours per night (between 0 and 24)')
    Stress_Level: Literal['Medium', 'Low', 'Very High', 'High']


# pydantic model for the prediction response to validate the output data
class PredictionResponse(BaseModel):
    predictedMentalHealthScore: float




@app.get('/')
def greet():
    return {'Welcome to Mental Health Project'}


top_10_countries = ['Other','India','USA','Canada','Australia','UK','Germany','Mexico','Turkey','France']

@app.post('/predict', response_model=PredictionResponse)
def predict(data: StudentData):

    countryGrouped = data.Country if data.Country in top_10_countries else 'Other'

    input_row = pd.DataFrame([{
        'Age': data.Age,
        'Gender': data.Gender,
        'Country': data.Country,
        'Academic_Level': data.Academic_Level,
        'Most_Used_Platform': data.Most_Used_Platform,
        'Purpose_Of_Use': data.Purpose_Of_Use,
        'Avg_Daily_Usage_Hours': data.Avg_Daily_Usage_Hours,
        'Daily_Unlocks': data.Daily_Unlocks,
        'Study_Hours': data.Study_Hours,
        'Physical_Activity_Hours': data.Physical_Activity_Hours,
        'Sleep_Hours_Per_Night': data.Sleep_Hours_Per_Night,
        'Stress_Level': data.Stress_Level,
        'Grouped_Country': countryGrouped
    }])

    prediction = model.predict(input_row)[0]

    return PredictionResponse(predictedMentalHealthScore=round(float(prediction),2))