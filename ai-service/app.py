# nova/ai-service/app.py

from flask import Flask, request, jsonify
from flask_cors import CORS

app = Flask(__name__)
CORS(app) # Enable CORS for all routes

# --- Simple Rule-Based AI Logic ---
def generate_insights(summary):
    income = summary.get('total_income', 0)
    expense = summary.get('total_expense', 0)
    categories = summary.get('categories', {})

    insights = []
    spare = max(0, income - expense)
    
    # Rule 1: Suggest a savings deposit (25% of spare money)
    suggested_save = spare * 0.25
    if suggested_save > 100:
        insights.append({
            "type": "Savings Suggestion",
            "message": f"Nova AI suggests moving ₹{suggested_save:.2f} into your SmartVault this month (25% of spare income).",
            "amount": suggested_save
        })
    
    # Rule 2: High Food Expense Warning (if > 20% of income)
    food_expense = categories.get('Food', 0)
    if income > 0 and food_expense > 0.20 * income:
        savings_potential = food_expense * 0.10
        insights.append({
            "type": "Spending Coach",
            "message": f"Food spending is high ({food_expense/income:.0%}). Try cutting dining out to save ₹{savings_potential:.2f} next month.",
            "amount": savings_potential
        })
    
    if not insights:
        insights.append({"type": "General Advice", "message": "Good job managing your finances! Keep tracking your expenses."})

    return insights

# --- Flask API Endpoint ---

@app.route('/insights', methods=['POST'])
def get_insights():
    # Expects JSON data: {"summary": {...}} from the Node.js backend
    data = request.json
    summary = data.get('summary', {})
    
    insights = generate_insights(summary)
    
    return jsonify({"insights": insights})

if __name__ == '__main__':
    # Flask runs on port 5000
    app.run(host='0.0.0.0', port=5000)