def get_recommendations(data, risk):
    recs = []

    # ================= LOW RISK =================
    if risk == "Low":
        recs.append("Project is performing well and on track.")
        recs.append("Maintain current budget and resource utilization.")
        recs.append("Continue monitoring progress and risks periodically.")
        recs.append("Ensure consistent communication within the team.")
        return recs

    # ================= MEDIUM RISK =================
    if risk == "Medium":
        recs.append("Project shows early signs of risk. Monitor closely.")

        if data.budget_used > data.budget_allocated * 0.8:
            recs.append("Budget usage is increasing. Optimize cost allocation.")

        if data.task_completion_percentage < 70:
            recs.append("Task completion is slowing down. Improve team productivity.")

        if data.open_issues > 5:
            recs.append("Moderate number of open issues. Address them proactively.")

        if data.deadline_adherence < 80:
            recs.append("Deadlines are slightly slipping. Improve scheduling.")

        if data.resource_utilization > 85:
            recs.append("High resource utilization. Balance workload.")

        return recs

    # ================= HIGH RISK =================
    if risk == "High":
        recs.append("Project is at high risk. Immediate action required.")

        if data.budget_used > data.budget_allocated * 0.9:
            recs.append("Budget nearly exhausted. Re-evaluate financial planning.")

        if data.task_completion_percentage < 50:
            recs.append("Very low completion rate. Increase workforce or adjust scope.")

        if data.open_issues > 8:
            recs.append("Critical number of issues. Prioritize bug fixing immediately.")

        if data.deadline_adherence < 70:
            recs.append("Deadlines are not being met. Implement strict tracking.")

        if data.resource_utilization > 90:
            recs.append("Team is overworked. Reduce workload to avoid burnout.")

        return recs

    # ================= FALLBACK =================
    recs.append("No specific recommendations available.")
    return recs