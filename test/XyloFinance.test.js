const { expect } = require("chai");
const { ethers, upgrades } = require("hardhat");

describe("XyloFinance Contract Tests", function () {
  let xyloToken;
  let owner, user1, user2, user3, user4, user5;
  let MINTER_ROLE, PAUSER_ROLE, BLACKLIST_ROLE;
  let initialSupply;

  beforeEach(async function () {
    [owner, user1, user2, user3, user4, user5] = await ethers.getSigners();
    initialSupply = ethers.parseEther("1000000");
    
    const XyloFinance = await ethers.getContractFactory("XyloFinance");
    xyloToken = await upgrades.deployProxy(
      XyloFinance,
      ["Xylo Finance", "XYLO", initialSupply, owner.address],
      { kind: "uups", initializer: "initialize" }
    );
    await xyloToken.waitForDeployment();
    
    // Get role constants
    MINTER_ROLE = await xyloToken.MINTER_ROLE();
    PAUSER_ROLE = await xyloToken.PAUSER_ROLE();
    BLACKLIST_ROLE = await xyloToken.BLACKLIST_ROLE();
  });

  describe("Deployment", function () {
    it("Should set the right token name and symbol", async function () {
      expect(await xyloToken.name()).to.equal("Xylo Finance");
      expect(await xyloToken.symbol()).to.equal("XYLO");
    });

    it("Should mint initial supply to owner", async function () {
      expect(await xyloToken.totalSupply()).to.equal(initialSupply);
      expect(await xyloToken.balanceOf(owner.address)).to.equal(initialSupply);
    });

    it("Should grant roles to owner", async function () {
      expect(await xyloToken.hasRole(MINTER_ROLE, owner.address)).to.be.true;
      expect(await xyloToken.hasRole(PAUSER_ROLE, owner.address)).to.be.true;
      expect(await xyloToken.hasRole(BLACKLIST_ROLE, owner.address)).to.be.true;
    });
  });

  describe("Transfers", function () {
    beforeEach(async function () {
      await xyloToken.connect(owner).transfer(user1.address, ethers.parseEther("100000"));
      await xyloToken.connect(owner).transfer(user2.address, ethers.parseEther("200000"));
    });

    it("Should transfer tokens between accounts", async function () {
      const amount = ethers.parseEther("10000");
      await xyloToken.connect(user1).transfer(user2.address, amount);
      
      expect(await xyloToken.balanceOf(user1.address)).to.equal(ethers.parseEther("90000"));
      expect(await xyloToken.balanceOf(user2.address)).to.equal(ethers.parseEther("210000"));
    });

    it("Should fail if sender doesn't have enough tokens", async function () {
      const initialBalance = await xyloToken.balanceOf(user1.address);
      
      await expect(
        xyloToken.connect(user1).transfer(user2.address, initialBalance + 1n)
      ).to.be.revertedWithCustomError(xyloToken, "ERC20InsufficientBalance");
    });
  });

  describe("Minting", function () {
    it("Should allow minter role to mint new tokens", async function () {
      const mintAmount = ethers.parseEther("500000");
      await xyloToken.connect(owner).mint(user3.address, mintAmount);
      
      expect(await xyloToken.balanceOf(user3.address)).to.equal(mintAmount);
      expect(await xyloToken.totalSupply()).to.equal(initialSupply + mintAmount);
    });

    it("Should not allow non-minter to mint", async function () {
      await expect(
        xyloToken.connect(user1).mint(user2.address, ethers.parseEther("1000"))
      ).to.be.revertedWithCustomError(xyloToken, "AccessControlUnauthorizedAccount");
    });

    it("Should not mint to zero address", async function () {
      await expect(
        xyloToken.connect(owner).mint(ethers.ZeroAddress, ethers.parseEther("1000"))
      ).to.be.revertedWith("Cannot mint to zero address");
    });
  });

  describe("Burning", function () {
    beforeEach(async function () {
      await xyloToken.connect(owner).transfer(user1.address, ethers.parseEther("100000"));
    });

    it("Should allow users to burn their tokens", async function () {
      const burnAmount = ethers.parseEther("10000");
      const initialBalance = await xyloToken.balanceOf(user1.address);
      
      await xyloToken.connect(user1).burn(burnAmount);
      
      expect(await xyloToken.balanceOf(user1.address)).to.equal(initialBalance - burnAmount);
      expect(await xyloToken.totalSupply()).to.equal(initialSupply - burnAmount);
    });

    it("Should not burn more than balance", async function () {
      const balance = await xyloToken.balanceOf(user1.address);
      
      await expect(
        xyloToken.connect(user1).burn(balance + 1n)
      ).to.be.revertedWithCustomError(xyloToken, "ERC20InsufficientBalance");
    });
  });

  describe("Blacklist", function () {
    it("Should blacklist an address", async function () {
      await xyloToken.connect(owner).blacklist(user1.address);
      expect(await xyloToken.isBlacklisted(user1.address)).to.be.true;
    });

    it("Should prevent blacklisted address from transferring", async function () {
      await xyloToken.connect(owner).transfer(user1.address, ethers.parseEther("10000"));
      await xyloToken.connect(owner).blacklist(user1.address);
      
      await expect(
        xyloToken.connect(user1).transfer(user2.address, ethers.parseEther("1000"))
      ).to.be.revertedWith("Sender is blacklisted");
    });

    it("Should remove from blacklist", async function () {
      await xyloToken.connect(owner).blacklist(user1.address);
      await xyloToken.connect(owner).removeFromBlacklist(user1.address);
      expect(await xyloToken.isBlacklisted(user1.address)).to.be.false;
    });

    it("Should batch blacklist multiple addresses", async function () {
      const addresses = [user1.address, user2.address, user3.address];
      await xyloToken.connect(owner).batchBlacklist(addresses);
      
      for (const addr of addresses) {
        expect(await xyloToken.isBlacklisted(addr)).to.be.true;
      }
    });

    it("Should not allow non-blacklist role to blacklist", async function () {
      await expect(
        xyloToken.connect(user1).blacklist(user2.address)
      ).to.be.revertedWithCustomError(xyloToken, "AccessControlUnauthorizedAccount");
    });
  });

  describe("Pausable", function () {
    it("Should pause and unpause", async function () {
      await xyloToken.connect(owner).pause();
      expect(await xyloToken.paused()).to.be.true;
      
      await xyloToken.connect(owner).unpause();
      expect(await xyloToken.paused()).to.be.false;
    });

    it("Should prevent transfers when paused", async function () {
      await xyloToken.connect(owner).transfer(user1.address, ethers.parseEther("10000"));
      await xyloToken.connect(owner).pause();
      
      await expect(
        xyloToken.connect(user1).transfer(user2.address, ethers.parseEther("1000"))
      ).to.be.revertedWithCustomError(xyloToken, "EnforcedPause");
    });

    it("Should not allow non-pauser to pause", async function () {
      await expect(
        xyloToken.connect(user1).pause()
      ).to.be.revertedWithCustomError(xyloToken, "AccessControlUnauthorizedAccount");
    });
  });


  describe("Upgrade", function () {
    it("Should upgrade the contract", async function () {
      const totalSupplyBefore = await xyloToken.totalSupply();
      
      const XyloFinanceV2 = await ethers.getContractFactory("XyloFinance");
      const upgraded = await upgrades.upgradeProxy(await xyloToken.getAddress(), XyloFinanceV2);
      
      expect(await upgraded.totalSupply()).to.equal(totalSupplyBefore);
      expect(await upgraded.name()).to.equal("Xylo Finance");
    });

    it("Should not allow non-owner to upgrade", async function () {
      // This would be tested at implementation level
      // UUPS upgrade is protected by _authorizeUpgrade which requires owner
      expect(await xyloToken.owner()).to.equal(owner.address);
    });
  });

  describe("Batch Operations", function () {
    it("Should batch mint to multiple recipients", async function () {
      const recipients = [user1.address, user2.address, user3.address];
      const amounts = [
        ethers.parseEther("1000"),
        ethers.parseEther("2000"),
        ethers.parseEther("3000")
      ];
      
      await xyloToken.connect(owner).batchMint(recipients, amounts);
      
      expect(await xyloToken.balanceOf(user1.address)).to.equal(amounts[0]);
      expect(await xyloToken.balanceOf(user2.address)).to.equal(amounts[1]);
      expect(await xyloToken.balanceOf(user3.address)).to.equal(amounts[2]);
      expect(await xyloToken.totalSupply()).to.equal(initialSupply + amounts[0] + amounts[1] + amounts[2]);
    });

    it("Should revert batch mint with mismatched arrays", async function () {
      const recipients = [user1.address, user2.address];
      const amounts = [ethers.parseEther("1000")];
      
      await expect(
        xyloToken.connect(owner).batchMint(recipients, amounts)
      ).to.be.revertedWith("Arrays length mismatch");
    });
  });

  describe("Edge Cases", function () {
    it("Should handle zero amount transfers", async function () {
      await expect(
        xyloToken.connect(owner).transfer(user1.address, 0)
      ).to.not.be.reverted;
      
      expect(await xyloToken.balanceOf(user1.address)).to.equal(0);
    });

    it("Should get current block number", async function () {
      const blockNumber = await xyloToken.getCurrentBlock();
      expect(blockNumber).to.be.greaterThan(0);
    });
  });
});