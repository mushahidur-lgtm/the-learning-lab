Container Apps gives you containers without managing Kubernetes. AKS gives you Kubernetes itself.

## What to know

- An environment groups container apps that share a network and logs.
- A change to the container or its scale rules makes a new revision. Changes to secrets or ingress apply to the whole app.
- In multiple-revision mode you can split traffic for blue-green or gradual releases.
- KEDA scales on HTTP requests, queue length, CPU and more. Zero replicas costs nothing, but CPU or memory rules alone can't start from zero.
- In AKS, a Deployment runs pods, a Service gives them an address, and `kubectl apply -f` applies a manifest.
- Check `kubectl get pods`, then `describe`, then `logs`. `ImagePullBackOff` is about the image or access. `CrashLoopBackOff` is about the app.

## How to decide

> Need Kubernetes APIs or custom control: AKS. Otherwise: Container Apps.

## Common trap

Changing a secret and expecting running revisions to use it. Restart them or make a new revision.

## Try it

Write a scale rule for a worker that reads a Service Bus queue and scales to zero.
