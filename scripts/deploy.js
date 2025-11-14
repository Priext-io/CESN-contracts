// ============================================================================
// PRECISION - CORRECTED DEPLOYMENT SCRIPT
// ============================================================================
// Usage: npx hardhat run scripts/deploy.js --network bscTestnet
// ============================================================================

const fs = require("fs");
const path = require("path");

async function main() {
  console.log(`
╔════════════════════════════════════════════════════════════════╗
║           PRECISION  - CONTRACT DEPLOYMENT             ║
╚════════════════════════════════════════════════════════════════╝
  `);

  const [deployer] = await ethers.getSigners();
  console.log(`✓ Deployer Account: ${deployer.address}`);

  const balance = await ethers.provider.getBalance(deployer.address);
  const balanceInBNB = ethers.formatEther(balance);
  console.log(`✓ Account Balance: ${balanceInBNB} BNB`);

  if (parseFloat(balanceInBNB) < 0.1) {
    console.error(`\n❌ ERROR: Insufficient balance! You need at least 0.1 BNB.`);
    process.exit(1);
  }

  // Setup oracle addresses
  const ORACLE_1 = process.env.ORACLE_1 || deployer.address;
  const ORACLE_2 = process.env.ORACLE_2 || deployer.address;
  const ORACLE_3 = process.env.ORACLE_3 || deployer.address;
  console.log(`\n📋 Oracles: ${ORACLE_1}, ${ORACLE_2}, ${ORACLE_3}`);

  // Deploy CESNToken
  console.log(`\n📦 Deploying CESNToken...`);
  const CESNToken = await ethers.getContractFactory("CESNToken");
  const cesn = await CESNToken.deploy(deployer.address);
  await cesn.waitForDeployment();
  console.log(`✓ CESNToken: ${await cesn.getAddress()}`);

  // Deploy PCSAlignmentGuard
  console.log(`\n📦 Deploying PCSAlignmentGuard...`);
  const PCS = await ethers.getContractFactory("PCSAlignmentGuard");
  const pcs = await PCS.deploy([ORACLE_1, ORACLE_2, ORACLE_3]);
  await pcs.waitForDeployment();
  console.log(`✓ PCSAlignmentGuard: ${await pcs.getAddress()}`);

  // Deploy FinalityEngine (with placeholder BondEscrow)
  console.log(`\n📦 Deploying FinalityEngine...`);
  const FinalityEngine = await ethers.getContractFactory("FinalityEngine");
  const finality = await FinalityEngine.deploy(
    ethers.ZeroAddress, // Will be set after BondEscrow
    await pcs.getAddress(),
    deployer.address
  );
  await finality.waitForDeployment();
  console.log(`✓ FinalityEngine: ${await finality.getAddress()}`);

  // Deploy DisputeModule (with placeholder BondEscrow)
  console.log(`\n📦 Deploying DisputeModule...`);
  const DisputeModule = await ethers.getContractFactory("DisputeModule");
  const dispute = await DisputeModule.deploy(
    await finality.getAddress(),
    ethers.ZeroAddress, // Will be set after BondEscrow
    await pcs.getAddress(),
    deployer.address
  );
  await dispute.waitForDeployment();
  console.log(`✓ DisputeModule: ${await dispute.getAddress()}`);

  // Deploy BondEscrow (with REAL addresses)
  console.log(`\n📦 Deploying BondEscrow...`);
  const BondEscrow = await ethers.getContractFactory("BondEscrow");
  const escrow = await BondEscrow.deploy(
    await cesn.getAddress(),
    await finality.getAddress(),
    await dispute.getAddress(),
    deployer.address
  );
  await escrow.waitForDeployment();
  console.log(`✓ BondEscrow: ${await escrow.getAddress()}`);

  // Wire contracts together
  console.log(`\n🔗 Wiring contracts...`);
  
  console.log(`  → FinalityEngine.setBondEscrow()`);
  let tx = await finality.setBondEscrow(await escrow.getAddress());
  await tx.wait();

  console.log(`  → DisputeModule.setBondEscrow()`);
  tx = await dispute.setBondEscrow(await escrow.getAddress());
  await tx.wait();

  // Verify wiring
  const feEscrow = await finality.bondEscrow();
  const dmEscrow = await dispute.bondEscrow();
  console.log(`\n🔍 Verification:`);
  console.log(`  FinalityEngine.bondEscrow: ${feEscrow}`);
  console.log(`  DisputeModule.bondEscrow: ${dmEscrow}`);
  
  if (feEscrow === await escrow.getAddress() && dmEscrow === await escrow.getAddress()) {
    console.log(`  ✅ All contracts wired correctly!`);
  } else {
    throw new Error("Wiring mismatch!");
  }

  // Save deployment
  const addresses = {
    network: "bscTestnet",
    chainId: 97,
    timestamp: new Date().toISOString(),
    deployer: deployer.address,
    contracts: {
      CESNToken: await cesn.getAddress(),
      PCSAlignmentGuard: await pcs.getAddress(),
      FinalityEngine: await finality.getAddress(),
      DisputeModule: await dispute.getAddress(),
      BondEscrow: await escrow.getAddress(),
    },
  };

  fs.writeFileSync("deployment.json", JSON.stringify(addresses, null, 2));
  console.log(`\n💾 Deployment saved to: deployment.json`);
}

main()
  .then(() => console.log(`\n✅ Deployment complete!`))
  .catch((error) => {
    console.error(`\n❌ Deployment failed:`, error);
    process.exit(1);
  });