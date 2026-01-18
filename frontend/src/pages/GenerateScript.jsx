'use client'

import React, { useState, useRef } from "react";
import ServiceSelector from "../components/ServiceSelector";
import JSZip from "jszip";
import { saveAs } from "file-saver";

// AWS FORM
import LambdaForm from "../components/forms/AWS/LambdaForm";
import S3Form from "../components/forms/AWS/S3Form";
import EC2Form from "../components/forms/AWS/EC2Form";
import RDSForm from "../components/forms/AWS/RDSForm";
import DynamoDBForm from "../components/forms/AWS/DynamoDBForm";

// GCP FORM
import CloudFunctionForm from "../components/forms/GCP/CloudFunctionForm";
import StorageForm from "../components/forms/GCP/StorageForm";
import ComputeEngineForm from "../components/forms/GCP/ComputeEngineForm";
import CloudSQLForm from "../components/forms/GCP/CloudSQLForm";

// AZURE FORM
import FunctionAppForm from "../components/forms/AZURE/FunctionAppForm";
import StorageAccountForm from "../components/forms/AZURE/StorageAccountForm";
import VMForm from "../components/forms/AZURE/VMForm";
import SQLDatabaseForm from "../components/forms/AZURE/SQLDatabaseForm";

export default function GenerateScript() {
  const s3FormRef = useRef();

  const [cloudProvider, setCloudProvider] = useState("");
  const [selectedServices, setSelectedServices] = useState({});

 
  const [lambdaData, setLambdaData] = useState(null);
  const [s3Data, setS3Data] = useState(null);
  const [ec2Data, setEC2Data] = useState(null);
  const [rdsData, setRDSData] = useState(null);
  const [dynamoData, setDynamoData] = useState(null);


  const [cloudFunctionData, setCloudFunctionData] = useState(null);
  const [storageData, setStorageData] = useState(null);
  const [computeEngineData, setComputeEngineData] = useState(null);
  const [cloudSQLData, setCloudSQLData] = useState(null);

  
  const [functionAppData, setFunctionAppData] = useState(null);
  const [storageAccountData, setStorageAccountData] = useState(null);
  const [vmData, setVMData] = useState(null);
  const [sqlDatabaseData, setSQLDatabaseData] = useState(null);

  const cloudOptions = ["AWS", "GCP", "Azure"];

  const awsServiceList = [
    { key: "lambda", label: "AWS Lambda" },
    { key: "s3", label: "Amazon S3" },
    { key: "ec2", label: "Amazon EC2" },
    { key: "rds", label: "Amazon RDS" },
    { key: "dynamodb", label: "Amazon DynamoDB" },
  ];

  const gcpServiceList = [
    { key: "cloudFunction", label: "Cloud Functions" },
    { key: "storage", label: "Cloud Storage" },
    { key: "computeEngine", label: "Compute Engine" },
    { key: "cloudSQL", label: "Cloud SQL" },
  ];

  const azureServiceList = [
    { key: "functionApp", label: "Azure Function App" },
    { key: "storageAccount", label: "Azure Storage Account" },
    { key: "vm", label: "Virtual Machines" },
    { key: "sqlDatabase", label: "Azure SQL Database" },
  ];

  
  const validateInputs = () => {
    if (!cloudProvider) {
      alert("Please select a cloud provider.");
      return false;
    }

    if (Object.values(selectedServices).every((v) => !v)) {
      alert("Select at least one service.");
      return false;
    }

    // AWS
    if (cloudProvider === "AWS") {
      if (selectedServices.lambda && !lambdaData) return alert("Lambda: Fill all mandatory fields.");
      if (selectedServices.s3 && (!s3Data || !s3FormRef.current.validate())) return alert("S3: Fill all mandatory fields.");
      if (selectedServices.ec2 && !ec2Data) return alert("EC2: Fill all mandatory fields.");
      if (selectedServices.rds && !rdsData) return alert("RDS: Fill all mandatory fields.");
      if (selectedServices.dynamodb && !dynamoData) return alert("DynamoDB: Fill all mandatory fields.");
    }

    // GCP
    if (cloudProvider === "GCP") {
      if (selectedServices.cloudFunction && !cloudFunctionData) return alert("Cloud Function: Fill all mandatory fields.");
      if (selectedServices.storage && !storageData) return alert("Storage: Fill all mandatory fields.");
      if (selectedServices.computeEngine && !computeEngineData) return alert("Compute Engine: Fill all mandatory fields.");
      if (selectedServices.cloudSQL && !cloudSQLData) return alert("Cloud SQL: Fill all mandatory fields.");
    }

    // Azure
    if (cloudProvider === "Azure") {
      if (selectedServices.functionApp && !functionAppData) return alert("Function App: Fill all mandatory fields.");
      if (selectedServices.storageAccount && !storageAccountData) return alert("Storage Account: Fill all mandatory fields.");
      if (selectedServices.vm && !vmData) return alert("VM: Fill all mandatory fields.");
      if (selectedServices.sqlDatabase && !sqlDatabaseData) return alert("SQL Database: Fill all mandatory fields.");
    }

    return true;
  };
  
  const buildInfraSpec = () => {
  const services = [];

  if (cloudProvider === "AWS") {
    if (selectedServices.lambda) {
      services.push({
        type: "lambda",
        ...lambdaData,
      });
    }
    if (selectedServices.s3) {
      services.push({
        type: "s3",
        ...s3Data,
      });
    }
    if (selectedServices.ec2) {
      services.push({
        type: "ec2",
        ...ec2Data,
      });
    }
    if (selectedServices.rds) {
      services.push({
        type: "rds",
        ...rdsData,
      });
    }
    if (selectedServices.dynamodb) {
      services.push({
        type: "dynamodb",
        ...dynamoData,
      });
    }
  }

  if (cloudProvider === "GCP") {
    if (selectedServices.cloudFunction) {
      services.push({ type: "cloudFunction", ...cloudFunctionData });
    }
    if (selectedServices.storage) {
      services.push({ type: "storage", ...storageData });
    }
    if (selectedServices.computeEngine) {
      services.push({ type: "computeEngine", ...computeEngineData });
    }
    if (selectedServices.cloudSQL) {
      services.push({ type: "cloudSQL", ...cloudSQLData });
    }
  }

  if (cloudProvider === "Azure") {
    if (selectedServices.functionApp) {
      services.push({ type: "functionApp", ...functionAppData });
    }
    if (selectedServices.storageAccount) {
      services.push({ type: "storageAccount", ...storageAccountData });
    }
    if (selectedServices.vm) {
      services.push({ type: "vm", ...vmData });
    }
    if (selectedServices.sqlDatabase) {
      services.push({ type: "sqlDatabase", ...sqlDatabaseData });
    }
  }

  return {
    cloudProvider,
    services,
  };
};

  const handleGenerate = async () => {
  if (!validateInputs()) return;

  const infraSpec = buildInfraSpec();

  const res = await fetch("http://localhost:5000/generate-terraform", {
  method: "POST",
  headers: {
    "Content-Type": "application/json",
  },
  body: JSON.stringify({ infraSpec }),
});

  if (!res.ok) {
    alert("Failed to generate Terraform");
    return;
  }

  const tfFiles = await res.json();

  const zip = new JSZip();
  zip.file("provider.tf", tfFiles.provider_tf);
  zip.file("main.tf", tfFiles.main_tf);
  zip.file("variables.tf", tfFiles.variables_tf);
  zip.file("outputs.tf", tfFiles.outputs_tf);

  const blob = await zip.generateAsync({ type: "blob" });
  saveAs(blob, "terraform_infra.zip");
};



  return (
    <div className="min-h-screen bg-gray-900 p-8 space-y-6">
      <h2 className="text-2xl font-semibold text-white">Select Cloud Provider</h2>
      <select
        value={cloudProvider}
        onChange={(e) => {
          setCloudProvider(e.target.value);
          setSelectedServices({});
        }}
        className="bg-gray-800 text-white p-2 rounded w-full"
      >
        <option value="">-- Select Cloud --</option>
        {cloudOptions.map((cloud) => (
          <option key={cloud} value={cloud}>
            {cloud}
          </option>
        ))}
      </select>

      {cloudProvider && (
        <>
        <span className="flex">  <h2 className="text-xl font-semibold text-white">Select Services</h2> <h3 className="text-blue-600 ml-8 py-1"> We are adding more services soon!!!</h3></span>
          <ServiceSelector
            services={
              cloudProvider === "AWS"
                ? awsServiceList
                : cloudProvider === "GCP"
                ? gcpServiceList
                : azureServiceList
            }
            onChange={setSelectedServices}
          />
        </>
      )}

      {/* AWS Forms */}
      {cloudProvider === "AWS" && selectedServices.lambda && <LambdaForm onChange={setLambdaData} />}
      {cloudProvider === "AWS" && selectedServices.s3 && <S3Form ref={s3FormRef} onChange={setS3Data} />}
      {cloudProvider === "AWS" && selectedServices.ec2 && <EC2Form onChange={setEC2Data} />}
      {cloudProvider === "AWS" && selectedServices.rds && <RDSForm onChange={setRDSData} />}
      {cloudProvider === "AWS" && selectedServices.dynamodb && <DynamoDBForm onChange={setDynamoData} />}

      {/* GCP Forms */}
      {cloudProvider === "GCP" && selectedServices.cloudFunction && <CloudFunctionForm onChange={setCloudFunctionData} />}
      {cloudProvider === "GCP" && selectedServices.storage && <StorageForm onChange={setStorageData} />}
      {cloudProvider === "GCP" && selectedServices.computeEngine && <ComputeEngineForm onChange={setComputeEngineData} />}
      {cloudProvider === "GCP" && selectedServices.cloudSQL && <CloudSQLForm onChange={setCloudSQLData} />}

      {/* Azure Forms */}
      {cloudProvider === "Azure" && selectedServices.functionApp && <FunctionAppForm onChange={setFunctionAppData} />}
      {cloudProvider === "Azure" && selectedServices.storageAccount && <StorageAccountForm onChange={setStorageAccountData} />}
      {cloudProvider === "Azure" && selectedServices.vm && <VMForm onChange={setVMData} />}
      {cloudProvider === "Azure" && selectedServices.sqlDatabase && <SQLDatabaseForm onChange={setSQLDatabaseData} />}

      <button
        onClick={handleGenerate}
        className="bg-blue-600 text-white p-2 rounded w-full hover:bg-blue-700 transition-colors"
      >
        Generate Terraform Files
      </button>
    </div>
  );
}