# deploy-kubernetes.ps1

# Apply only the parts matching the label for the configmap and the textStore
kubectl apply -f sweem_vs1.yaml -l data=config
kubectl apply -f sweem_vs1.yaml -l app=textstore

# Extract the clusterIP
$textstoreip= kubectl get services/textstore-service --template='{{.spec.clusterIP}}' 

# Retrieve the ConfigMap, replace "NOTSET" with the clusterIP, and re-apply.
kubectl get configmap/sweemapp-config -o yaml | ForEach-Object { $_ -replace 'NOTSET', $textstoreip } | kubectl apply -f -

# start the worker
kubectl apply -f sweem_vs1.yaml -l app=sweemworker

# Finally, start the sweemapp
kubectl apply -f sweem_vs1.yaml -l app=sweemapp

