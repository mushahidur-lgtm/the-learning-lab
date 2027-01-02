**Azure Container Apps** runs containers and hides Kubernetes from you. **Azure Kubernetes Service (AKS)** gives you Kubernetes itself. In both, you need to know how an app is changed, scaled and repaired.

## What to know

**Container Apps**

- An **environment** holds apps that share a virtual network and logs.
- A change to the image, the variables or the scale rules makes a new **revision**. Ingress, secrets and traffic rules belong to the whole app and make none.
- In **single** mode, traffic moves when the new revision is ready. In **multiple** mode, you split traffic between revisions. A **label** gives one revision its own address for tests.
- Scale rules use **KEDA**: HTTP, TCP, CPU, memory, or events such as queue length.
- With no ingress, no scale rule and no minimum, an app goes to zero and can't start again.
- Work that starts, finishes and stops belongs in a **job**.

**AKS**

- A manifest describes what you want. `kubectl apply -f` sends it. A **Deployment** keeps pods running, and a **Service** gives them one address.
- The Service finds pods by their **labels**. Its `targetPort` must be the port in the container.
- **Requests** decide where a pod is placed. **Limits** are enforced: too much CPU is slowed down, and too much memory can end the container.
- A **readiness** probe decides if a pod gets traffic. A **liveness** probe restarts it. A **startup** probe gives slow apps time.

**Where to look**

| Sign | Look at |
|---|---|
| Pod is `Pending` | `kubectl describe`: usually too little CPU or memory |
| `ImagePullBackOff` | Image name, tag and pull rights |
| `CrashLoopBackOff` | `kubectl logs --previous`: the app itself |
| Service gives no answer | Labels, endpoints and `targetPort` |
| Container App is degraded | Probes, target port and **system logs** |

In Container Apps, **console logs** hold what your app prints. **System logs** hold what the platform did.

## Worked example

A worker turns uploaded files into embeddings. The work comes in bursts, from a Service Bus queue.

```bicep
scale: {
  minReplicas: 0
  maxReplicas: 20
  rules: [{
    name: 'queue-rule'
    custom: {
      type: 'azure-servicebus'
      metadata: { queueName: 'files', namespace: 'lab-bus', messageCount: '5' }
    }
  }]
}
```

Each replica should take about five messages. At night the queue is empty, so the app goes to zero and costs nothing. A CPU rule alone couldn't do this: it always keeps one replica, because with none there is no CPU to measure.

## How to decide

> You need the Kubernetes API, your own operators or control of the nodes: AKS. Otherwise: Container Apps.

## Common trap

Changing a secret's value and expecting the running app to use it. Restart the revision or make a new one. A Key Vault reference **without** a version is different: Container Apps picks up the new version within 30 minutes and restarts the revision.

## Try it

A Service in AKS gives no answer, but its pods are running. Write down the five things you'd check, in order, with the command for each.
