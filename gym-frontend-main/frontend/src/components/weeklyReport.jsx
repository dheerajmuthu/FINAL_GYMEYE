import React, { useEffect } from "react";
import { ArrowLeft } from "lucide-react";
import { weeklyReportData as d } from "../pages/AnalyticsDashboard";

function weeklyReport({ onClose }) {
  useEffect(() => {
    document.body.style.overflow = "hidden";
    document.documentElement.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "";
      document.documentElement.style.overflow = "";
    };
  }, []);

  const hours = Math.floor(d.stats.workoutTimeMinutes / 60);
  const mins = d.stats.workoutTimeMinutes % 60;
  const workoutTimeLabel = `${hours}h ${mins}m`;

  return (
    <div className="fixed inset-0 flex justify-center items-center backdrop-blur-sm z-50">
      <div className="flex items-center justify-center p-6 w-full h-full pt-20">

        {/* Scrollable Fixed Card */}
        <div className="w-full max-w-2xl h-[85vh] overflow-y-auto scrollbar-hide bg-slate-900/90 backdrop-blur-xl shadow-2xl rounded-3xl p-5 border border-slate-700/50">

          {/* Back Button */}
          <div className="mb-4">
            <button
              onClick={onClose}
              className="w-8 h-8 rounded-lg bg-transparent hover:bg-[#2a3142] flex items-center justify-center transition-colors"
            >
              <ArrowLeft className="w-5 h-5 text-slate-400" />
            </button>
          </div>

          {/* Header */}
          <div className="flex flex-col md:flex-row md:items-center md:justify-between border-b border-slate-700/50 pb-4">
            <div>
              <h1 className="text-2xl font-bold text-white">Weekly Fitness Report</h1>
              <p className="text-slate-400 mt-1 text-sm">{d.dateRange}</p>
            </div>
            <div className="mt-3 md:mt-0 bg-blue-500/20 text-blue-400 border border-blue-500/30 px-4 py-2 rounded-2xl font-semibold text-sm">
              Goal: {d.goal}
            </div>
          </div>

          {/* User Info */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mt-5">
            <div className="bg-slate-800/60 backdrop-blur-sm rounded-2xl p-4 border border-slate-700/50">
              <p className="text-xs text-slate-400">Member Name</p>
              <h2 className="text-lg font-semibold text-white mt-1">{d.member.name}</h2>
            </div>
            <div className="bg-slate-800/60 backdrop-blur-sm rounded-2xl p-4 border border-slate-700/50">
              <p className="text-xs text-slate-400">Member ID</p>
              <h2 className="text-lg font-semibold text-white mt-1">{d.member.id}</h2>
            </div>
            <div className="bg-green-500/20 rounded-2xl p-4 border border-green-500/30">
              <p className="text-xs text-green-400">Overall Status</p>
              <h2 className="text-lg font-bold text-green-400 mt-1">{d.member.status}</h2>
            </div>
          </div>

          {/* Weekly Stats */}
          <div className="mt-6">
            <h3 className="text-xl font-bold text-white mb-3">Weekly Activity</h3>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
              <StatCard title="Workouts"     value={`${d.stats.workouts} / ${d.stats.workoutsGoal}`} />
              <StatCard title="Calories"     value={`${d.stats.totalCalories.toLocaleString()} kcal`} />
              <StatCard title="Workout Time" value={workoutTimeLabel} />

            </div>
          </div>

          {/* Weekly Chart */}
          <div className="mt-6">
            <h3 className="text-xl font-bold text-white mb-3">Daily Breakdown</h3>
            <div className="h-48 bg-slate-800/30 rounded-xl px-6 py-4 flex items-end gap-3">
              {['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].map((day, i) => {
                const maxCal = Math.max(...d.dailyCalories);
                const cal = d.dailyCalories[i];
                const isRest = cal === 0;
                const calH = !isRest && maxCal > 0 ? (cal / maxCal) * 120 : 0;
                return (
                  <div key={day} className="flex flex-col items-center gap-1 flex-1">
                    <div className="flex items-end justify-center w-full" style={{ height: '120px' }}>
                      {isRest ? (
                        <div className="w-8 rounded-t-lg bg-slate-700/30 border border-dashed border-slate-600/40" style={{ height: '8px' }} title="Rest day" />
                      ) : (
                        <div
                          className="w-8 bg-gradient-to-t from-blue-600 to-blue-400 rounded-t-lg hover:opacity-80 transition-opacity"
                          style={{ height: `${calH}px` }}
                          title={`${cal} kcal`}
                        />
                      )}
                    </div>
                    <span className={`text-xs ${isRest ? 'text-slate-600' : 'text-slate-400'}`}>{day}</span>
                  </div>
                );
              })}
            </div>
            <div className="flex gap-4 mt-2">
              <div className="flex items-center gap-2"><div className="w-3 h-3 rounded-full bg-blue-500"/><span className="text-slate-400 text-xs">Calories burned per day</span></div>
            </div>
          </div>

          {/* Performance Table */}
          <div className="mt-6">
            <h3 className="text-xl font-bold text-white mb-3">Performance Improvement</h3>
            <div className="overflow-x-auto rounded-2xl border border-slate-700/50">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-slate-800/80 text-slate-300">
                    <th className="p-3 text-left">Exercise</th>
                    <th className="p-3 text-left">Previous</th>
                    <th className="p-3 text-left">Current</th>
                    <th className="p-3 text-left">Improvement</th>
                  </tr>
                </thead>
                <tbody>
                  {d.exercises.map((ex) => (
                    <TableRow key={ex.name} exercise={ex.name} prev={ex.prev} current={ex.current} improvement={ex.improvement} />
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* AI Insights */}
          <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-blue-500/10 rounded-2xl p-4 border border-blue-500/20">
              <h3 className="text-lg font-bold text-blue-400 mb-2">AI Posture Analysis</h3>
              <ul className="space-y-1 text-sm text-slate-300">
                {d.postureAnalysis.map((item, i) => <li key={i}>✔ {item}</li>)}
              </ul>
            </div>
            <div className="bg-yellow-500/10 rounded-2xl p-4 border border-yellow-500/20">
              <h3 className="text-lg font-bold text-yellow-400 mb-2">Recommendations</h3>
              <ul className="space-y-1 text-sm text-slate-300">
                {d.recommendations.map((item, i) => <li key={i}>• {item}</li>)}
              </ul>
            </div>
          </div>

          {/* Footer */}
          <div className="mt-6 bg-slate-800/60 backdrop-blur-sm rounded-2xl p-4 border border-slate-700/50">
            <h3 className="text-lg font-bold text-white mb-2">Final Remark</h3>
            <p className="text-slate-300 text-sm leading-relaxed">{d.finalRemark}</p>
          </div>

        </div>
      </div>
    </div>
  );
}

function StatCard({ title, value }) {
  return (
    <div className="bg-slate-800/60 backdrop-blur-sm rounded-2xl p-4 border border-blue-500/20 hover:border-blue-500/40 transition">
      <p className="text-slate-400 text-xs">{title}</p>
      <h2 className="text-lg font-bold text-white mt-1">{value}</h2>
    </div>
  );
}

function TableRow({ exercise, prev, current, improvement }) {
  return (
    <tr className="border-b border-slate-700/50 hover:bg-slate-800/40 transition">
      <td className="p-3 font-medium text-white">{exercise}</td>
      <td className="p-3 text-slate-300">{prev}</td>
      <td className="p-3 text-slate-300">{current}</td>
      <td className="p-3 text-green-400 font-semibold">{improvement}</td>
    </tr>
  );
}

export default weeklyReport;
