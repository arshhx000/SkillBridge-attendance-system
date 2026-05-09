import { useEffect, useMemo, useState } from "react";
import { Navigate, Route, Routes, useNavigate, useParams } from "react-router-dom";
import { SignedIn, SignedOut, SignIn, SignUp, UserButton, useAuth, useUser } from "@clerk/clerk-react";

const ROLE_TO_ROUTE = {
  STUDENT: "/dashboard/student",
  TRAINER: "/dashboard/trainer",
  INSTITUTION: "/dashboard/institution",
  PROGRAMME_MANAGER: "/dashboard/programme-manager",
  MONITORING_OFFICER: "/dashboard/monitoring-officer",
};
const ROLE_OPTIONS = Object.keys(ROLE_TO_ROUTE);
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000";

function AppShell({ children }) {
  return (
    <div className="page">
      <header className="header">
        <h1>SkillBridge</h1>
        <SignedIn>
          <UserButton />
        </SignedIn>
      </header>
      <main>{children}</main>
    </div>
  );
}

function useApi() {
  const { getToken } = useAuth();
  const { user } = useUser();
  return async function api(path, options = {}) {
    const request = async () => {
      const token = await getToken();
      const response = await fetch(`${API_BASE_URL}${path}`, {
        ...options,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
          ...(options.headers || {}),
        },
      });
      const data = await response.json().catch(() => ({}));
      return { response, data };
    };

    let { response, data } = await request();

    if (!response.ok && response.status === 403 && path !== "/auth/sync-user") {
      const role = String(user?.publicMetadata?.role || "").toUpperCase();
      if (role) {
        await requestSyncUser(getToken, { role, name: user?.fullName || "" });
        ({ response, data } = await request());
      }
    }

    if (!response.ok) throw new Error(data.message || "Request failed");
    return data;
  };
}

async function requestSyncUser(getToken, payload) {
  const token = await getToken();
  await fetch(`${API_BASE_URL}/auth/sync-user`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
  });
}

function RoleRedirect() {
  const { isLoaded, user } = useUser();
  if (!isLoaded) return <p>Loading...</p>;
  const role = String(user?.publicMetadata?.role || "").toUpperCase();
  return <Navigate to={ROLE_TO_ROUTE[role] || "/onboarding/role"} replace />;
}

function RoleGate({ allowedRoles, children }) {
  const { isLoaded, user } = useUser();
  if (!isLoaded) return <p>Loading...</p>;
  const role = String(user?.publicMetadata?.role || "").toUpperCase();
  if (!allowedRoles.includes(role)) return <Navigate to="/unauthorized" replace />;
  return children;
}

function RoleOnboarding() {
  const api = useApi();
  const { user } = useUser();
  const navigate = useNavigate();
  const [role, setRole] = useState("STUDENT");
  const [name, setName] = useState(user?.fullName || "");
  const [error, setError] = useState("");

  async function submit(e) {
    e.preventDefault();
    try {
      await api("/auth/sync-user", { method: "POST", body: JSON.stringify({ role, name }) });
      await user?.reload();
      navigate(ROLE_TO_ROUTE[role], { replace: true });
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <AppShell>
      <h2>Select Role</h2>
      <form onSubmit={submit}>
        <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Name" />
        <select value={role} onChange={(e) => setRole(e.target.value)}>
          {ROLE_OPTIONS.map((r) => <option key={r}>{r}</option>)}
        </select>
        <button type="submit">Continue</button>
      </form>
      {error ? <p>{error}</p> : null}
    </AppShell>
  );
}

function InviteAcceptPage() {
  const api = useApi();
  const { token } = useParams();
  const [msg, setMsg] = useState("");
  async function accept() {
    try {
      await api(`/invites/${token}/accept`, { method: "POST" });
      setMsg("Joined batch. Redirecting...");
    } catch (err) {
      setMsg(err.message);
    }
  }
  return <AppShell><h2>Invite</h2><button onClick={accept}>Join Batch</button><p>{msg}</p></AppShell>;
}

function StudentDashboard() {
  const api = useApi();
  const [sessions, setSessions] = useState([]);
  const [statusBySession, setStatusBySession] = useState({});
  const [message, setMessage] = useState("");

  async function load() {
    try {
      const data = await api("/sessions/active");
      setSessions(data);
    } catch (err) {
      setMessage(err.message);
    }
  }
  useEffect(() => { load(); }, []);

  async function mark(sessionId) {
    try {
      const status = statusBySession[sessionId] || "PRESENT";
      await api("/attendance/mark", {
        method: "POST",
        body: JSON.stringify({ session_id: sessionId, status }),
      });
      setMessage("Attendance marked.");
    } catch (err) {
      setMessage(err.message);
    }
  }

  return (
    <AppShell>
      <h2>Student Dashboard</h2>
      <table className="simple-table">
        <thead>
          <tr>
            <th>Title</th>
            <th>Batch</th>
            <th>Status</th>
            <th>Action</th>
          </tr>
        </thead>
        <tbody>
          {sessions.map((s) => (
            <tr key={s.id}>
              <td>{s.title}</td>
              <td>{s.batch?.name || "-"}</td>
              <td>
                <select value={statusBySession[s.id] || "PRESENT"} onChange={(e) => setStatusBySession((p) => ({ ...p, [s.id]: e.target.value }))}>
                  <option>PRESENT</option><option>ABSENT</option><option>LATE</option>
                </select>
              </td>
              <td><button onClick={() => mark(s.id)}>Mark Attendance</button></td>
            </tr>
          ))}
          {!sessions.length ? <tr><td colSpan="4">No active sessions.</td></tr> : null}
        </tbody>
      </table>
      <p className="message">{message}</p>
    </AppShell>
  );
}

function TrainerDashboard() {
  const api = useApi();
  const [batches, setBatches] = useState([]);
  const [sessions, setSessions] = useState([]);
  const [attendance, setAttendance] = useState([]);
  const [form, setForm] = useState({ batch_id: "", title: "", date: "", start_time: "", end_time: "" });
  const [message, setMessage] = useState("");

  async function load() {
    try {
      const [b, s] = await Promise.all([api("/trainer/batches"), api("/sessions/trainer")]);
      setBatches(b);
      setSessions(s);
      if (b[0] && !form.batch_id) setForm((f) => ({ ...f, batch_id: b[0].id }));
    } catch (err) {
      setMessage(err.message);
    }
  }
  useEffect(() => { load(); }, []);

  async function createSession() {
    try {
      if (!form.batch_id) {
        setMessage("No batch assigned to this trainer yet. Please assign a batch first.");
        return;
      }
      if (!form.title || !form.date || !form.start_time || !form.end_time) {
        setMessage("Please fill title, date, start time, and end time.");
        return;
      }
      const payload = {
        ...form,
        date: new Date(form.date).toISOString(),
        start_time: new Date(form.start_time).toISOString(),
        end_time: new Date(form.end_time).toISOString(),
      };
      await api("/sessions", { method: "POST", body: JSON.stringify(payload) });
      setMessage("Session created.");
      load();
    } catch (err) {
      setMessage(err.message);
    }
  }

  async function generateInvite(batchId) {
    try {
      const data = await api(`/batches/${batchId}/invite`, { method: "POST", body: JSON.stringify({ reusable: true }) });
      setMessage(`Invite link: ${data.inviteLink}`);
    } catch (err) {
      setMessage(err.message);
    }
  }

  async function viewAttendance(sessionId) {
    try {
      const data = await api(`/sessions/${sessionId}/attendance`);
      setAttendance(data.attendance || []);
    } catch (err) {
      setMessage(err.message);
    }
  }

  return (
    <AppShell>
      <h2>Trainer Dashboard</h2>
      <h3>Create Session</h3>
      <div className="form-row">
        <select value={form.batch_id} onChange={(e) => setForm({ ...form, batch_id: e.target.value })}>
          <option value="">Select batch</option>
          {batches.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
        </select>
        <input placeholder="Title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
        <input
          type="date"
          aria-label="Session date"
          title="Session date"
          placeholder="Session date"
          value={form.date}
          onChange={(e) => setForm({ ...form, date: e.target.value })}
        />
        <input
          type="datetime-local"
          aria-label="Start time"
          title="Start date and time"
          placeholder="Start date and time"
          value={form.start_time}
          onChange={(e) => setForm({ ...form, start_time: e.target.value })}
        />
        <input
          type="datetime-local"
          aria-label="End time"
          title="End date and time"
          placeholder="End date and time"
          value={form.end_time}
          onChange={(e) => setForm({ ...form, end_time: e.target.value })}
        />
        <button onClick={createSession} disabled={!batches.length}>Create Session</button>
      </div>
      <p className="message">Fill: Session Date, then Start Date & Time, then End Date & Time.</p>

      <h3>My Batches</h3>
      <table className="simple-table">
        <thead>
          <tr>
            <th>Batch Name</th>
            <th>Action</th>
          </tr>
        </thead>
        <tbody>
          {batches.map((b) => (
            <tr key={b.id}>
              <td>{b.name}</td>
              <td><button onClick={() => generateInvite(b.id)}>Generate Invite</button></td>
            </tr>
          ))}
          {!batches.length ? <tr><td colSpan="2">No batches assigned yet.</td></tr> : null}
        </tbody>
      </table>

      <h3>My Sessions</h3>
      <table className="simple-table">
        <thead>
          <tr>
            <th>Session</th>
            <th>Batch</th>
            <th>Action</th>
          </tr>
        </thead>
        <tbody>
          {sessions.map((s) => (
            <tr key={s.id}>
              <td>{s.title}</td>
              <td>{s.batch?.name || "-"}</td>
              <td><button onClick={() => viewAttendance(s.id)}>View Attendance</button></td>
            </tr>
          ))}
          {!sessions.length ? <tr><td colSpan="3">No sessions yet.</td></tr> : null}
        </tbody>
      </table>
      {attendance.length ? <pre>{JSON.stringify(attendance, null, 2)}</pre> : null}
      <p className="message">{message}</p>
    </AppShell>
  );
}

function InstitutionDashboard() {
  const api = useApi();
  const [me, setMe] = useState(null);
  const [batches, setBatches] = useState([]);
  const [trainers, setTrainers] = useState([]);
  const [assignableTrainers, setAssignableTrainers] = useState([]);
  const [trainerToAssignInstitution, setTrainerToAssignInstitution] = useState("");
  const [newBatchName, setNewBatchName] = useState("");
  const [batchTrainerMap, setBatchTrainerMap] = useState({});
  const [summaryByBatch, setSummaryByBatch] = useState({});
  const [message, setMessage] = useState("");

  async function load() {
    try {
      const meData = await api("/me");
      const meUser = meData?.user || meData;
      setMe(meUser);
      const institutionId = meUser?.institutionId || meUser?.institution_id;
      if (!institutionId) {
        setMessage("Institution is not linked to this user yet.");
        setBatches([]);
        setTrainers([]);
        return;
      }
      const [b, t, assignable] = await Promise.all([
        api(`/institutions/${institutionId}/batches`),
        api(`/institutions/${institutionId}/trainers`),
        api("/trainers/assignable"),
      ]);
      setBatches(b);
      setTrainers(t);
      setAssignableTrainers(assignable);
      const summaries = {};
      for (const batch of b) summaries[batch.id] = await api(`/batches/${batch.id}/summary`);
      setSummaryByBatch(summaries);
    } catch (err) {
      setMessage(err.message);
    }
  }

  useEffect(() => {
    (async () => {
      await load();
    })();
  }, []);

  async function assignTrainerToInstitution() {
    try {
      const institutionId = me?.institutionId || me?.institution_id;
      if (!institutionId || !trainerToAssignInstitution) {
        setMessage("Institution and trainer are required.");
        return;
      }
      await api(`/institutions/${institutionId}/trainers`, {
        method: "POST",
        body: JSON.stringify({ trainer_id: trainerToAssignInstitution }),
      });
      setTrainerToAssignInstitution("");
      setMessage("Trainer assigned to institution.");
      await load();
    } catch (err) {
      setMessage(err.message);
    }
  }

  async function createInstitutionBatch() {
    try {
      if (!newBatchName.trim()) {
        setMessage("Please enter a batch name.");
        return;
      }
      await api("/batches", {
        method: "POST",
        body: JSON.stringify({ name: newBatchName.trim() }),
      });
      setNewBatchName("");
      setMessage("Batch created.");
      await load();
    } catch (err) {
      setMessage(err.message);
    }
  }

  async function assignTrainerToBatch(batchId) {
    try {
      const trainerId = batchTrainerMap[batchId];
      if (!trainerId) {
        setMessage("Select trainer first.");
        return;
      }
      await api(`/batches/${batchId}/trainers`, {
        method: "POST",
        body: JSON.stringify({ trainer_id: trainerId }),
      });
      setMessage("Trainer assigned to batch.");
      await load();
    } catch (err) {
      setMessage(err.message);
    }
  }

  return (
    <AppShell>
      <h2>Institution Dashboard</h2>
      <h3>Assign Trainer To Institution</h3>
      <div className="form-row form-row-compact">
        <select
          value={trainerToAssignInstitution}
          onChange={(e) => setTrainerToAssignInstitution(e.target.value)}
        >
          <option value="">Select trainer</option>
          {assignableTrainers.map((t) => (
            <option key={t.id} value={t.id}>
              {t.name} ({t.email})
            </option>
          ))}
        </select>
        <button onClick={assignTrainerToInstitution}>Assign</button>
      </div>

      <h3>Trainers</h3>
      <table className="simple-table">
        <thead>
          <tr>
            <th>Name</th>
            <th>Email</th>
            <th>ID</th>
          </tr>
        </thead>
        <tbody>
          {trainers.map((t) => (
            <tr key={t.id}>
              <td>{t.name}</td>
              <td>{t.email}</td>
              <td><code>{t.id}</code></td>
            </tr>
          ))}
          {!trainers.length ? <tr><td colSpan="3">No trainers found.</td></tr> : null}
        </tbody>
      </table>

      <h3>Batches</h3>
      <div className="form-row form-row-compact">
        <input
          placeholder="New batch name"
          value={newBatchName}
          onChange={(e) => setNewBatchName(e.target.value)}
        />
        <button onClick={createInstitutionBatch}>Create Batch</button>
      </div>
      <table className="simple-table">
        <thead>
          <tr>
            <th>Batch</th>
            <th>Trainers</th>
            <th>Students</th>
            <th>Sessions</th>
            <th>Attendance</th>
            <th>Present</th>
            <th>Absent</th>
            <th>Late</th>
            <th>Assign Trainer</th>
          </tr>
        </thead>
        <tbody>
          {batches.map((b) => (
            <tr key={b.id}>
              <td>{b.name}</td>
              <td>{b.trainer_count}</td>
              <td>{b.student_count}</td>
              <td>{summaryByBatch[b.id]?.session_count ?? 0}</td>
              <td>{summaryByBatch[b.id]?.attendance_count ?? 0}</td>
              <td>{summaryByBatch[b.id]?.present_count ?? 0}</td>
              <td>{summaryByBatch[b.id]?.absent_count ?? 0}</td>
              <td>{summaryByBatch[b.id]?.late_count ?? 0}</td>
              <td>
                <select value={batchTrainerMap[b.id] || ""} onChange={(e) => setBatchTrainerMap((prev) => ({ ...prev, [b.id]: e.target.value }))}>
                  <option value="">Select trainer</option>
                  {trainers.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
                </select>
                <button onClick={() => assignTrainerToBatch(b.id)}>Assign</button>
              </td>
            </tr>
          ))}
          {!batches.length ? <tr><td colSpan="9">No batches found.</td></tr> : null}
        </tbody>
      </table>
      <p className="message">{message}</p>
    </AppShell>
  );
}

function ProgrammeManagerDashboard() {
  const api = useApi();
  const [programme, setProgramme] = useState(null);
  const [institutions, setInstitutions] = useState([]);
  const [message, setMessage] = useState("");
  useEffect(() => {
    (async () => {
      try {
        const [p, i] = await Promise.all([api("/programme/summary"), api("/institutions/summary")]);
        setProgramme(p);
        setInstitutions(i);
      } catch (err) {
        setMessage(err.message);
      }
    })();
  }, []);
  return (
    <AppShell>
      <h2>Programme Manager Dashboard</h2>
      <h3>Programme Summary</h3>
      <table className="simple-table">
        <tbody>
          {programme ? Object.entries(programme).map(([k, v]) => <tr key={k}><th>{k}</th><td>{String(v)}</td></tr>) : <tr><td>Loading...</td></tr>}
        </tbody>
      </table>
      <h3>Institution Summaries</h3>
      <table className="simple-table">
        <thead>
          <tr>
            <th>Institution</th>
            <th>Batches</th>
            <th>Trainers</th>
            <th>Students</th>
            <th>Sessions</th>
            <th>Attendance</th>
          </tr>
        </thead>
        <tbody>
          {institutions.map((row, idx) => (
            <tr key={`${row.institution_id}-${idx}`}>
              <td>{row.institution_id}</td>
              <td>{row.batch_count}</td>
              <td>{row.trainer_count}</td>
              <td>{row.student_count}</td>
              <td>{row.session_count}</td>
              <td>{row.attendance_count}</td>
            </tr>
          ))}
          {!institutions.length ? <tr><td colSpan="6">No institution data.</td></tr> : null}
        </tbody>
      </table>
      <p className="message">{message}</p>
    </AppShell>
  );
}

function MonitoringOfficerDashboard() {
  const api = useApi();
  const [summary, setSummary] = useState(null);
  const [institutions, setInstitutions] = useState([]);
  const [message, setMessage] = useState("");
  useEffect(() => {
    (async () => {
      try {
        const [p, i] = await Promise.all([api("/programme/summary"), api("/institutions/summary")]);
        setSummary(p);
        setInstitutions(i);
      } catch (err) {
        setMessage(err.message);
      }
    })();
  }, []);
  return (
    <AppShell>
      <h2>Monitoring Officer Dashboard (Read-only)</h2>
      <h3>Programme Summary</h3>
      <table className="simple-table">
        <tbody>
          {summary ? Object.entries(summary).map(([k, v]) => <tr key={k}><th>{k}</th><td>{String(v)}</td></tr>) : <tr><td>Loading...</td></tr>}
        </tbody>
      </table>
      <h3>Institution Summaries</h3>
      <table className="simple-table">
        <thead>
          <tr>
            <th>Institution</th>
            <th>Batches</th>
            <th>Trainers</th>
            <th>Students</th>
            <th>Sessions</th>
            <th>Attendance</th>
          </tr>
        </thead>
        <tbody>
          {institutions.map((row, idx) => (
            <tr key={`${row.institution_id}-${idx}`}>
              <td>{row.institution_id}</td>
              <td>{row.batch_count}</td>
              <td>{row.trainer_count}</td>
              <td>{row.student_count}</td>
              <td>{row.session_count}</td>
              <td>{row.attendance_count}</td>
            </tr>
          ))}
          {!institutions.length ? <tr><td colSpan="6">No institution data.</td></tr> : null}
        </tbody>
      </table>
      <p className="message">{message}</p>
    </AppShell>
  );
}

function Unauthorized() {
  return <AppShell><h2>Unauthorized</h2><p>Your role does not have access to this page.</p></AppShell>;
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<><SignedOut><Navigate to="/sign-in" replace /></SignedOut><SignedIn><RoleRedirect /></SignedIn></>} />
      <Route path="/sign-in/*" element={<div className="auth-page"><SignIn routing="path" path="/sign-in" /></div>} />
      <Route path="/sign-up/*" element={<div className="auth-page"><SignUp routing="path" path="/sign-up" /></div>} />
      <Route path="/onboarding/role" element={<><SignedOut><Navigate to="/sign-in" replace /></SignedOut><SignedIn><RoleOnboarding /></SignedIn></>} />
      <Route path="/invite/:token" element={<><SignedOut><Navigate to="/sign-in" replace /></SignedOut><SignedIn><RoleGate allowedRoles={["STUDENT"]}><InviteAcceptPage /></RoleGate></SignedIn></>} />
      <Route path="/dashboard/student" element={<SignedIn><RoleGate allowedRoles={["STUDENT"]}><StudentDashboard /></RoleGate></SignedIn>} />
      <Route path="/dashboard/trainer" element={<SignedIn><RoleGate allowedRoles={["TRAINER"]}><TrainerDashboard /></RoleGate></SignedIn>} />
      <Route path="/dashboard/institution" element={<SignedIn><RoleGate allowedRoles={["INSTITUTION"]}><InstitutionDashboard /></RoleGate></SignedIn>} />
      <Route path="/dashboard/programme-manager" element={<SignedIn><RoleGate allowedRoles={["PROGRAMME_MANAGER"]}><ProgrammeManagerDashboard /></RoleGate></SignedIn>} />
      <Route path="/dashboard/monitoring-officer" element={<SignedIn><RoleGate allowedRoles={["MONITORING_OFFICER"]}><MonitoringOfficerDashboard /></RoleGate></SignedIn>} />
      <Route path="/unauthorized" element={<Unauthorized />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
