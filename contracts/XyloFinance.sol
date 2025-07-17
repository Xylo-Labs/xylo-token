// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "@openzeppelin/contracts/token/ERC20/ERC20.sol";

contract XyloFinance is ERC20 {
    constructor(
        string memory _name,
        string memory _symbol,
        uint256 _initialSupply,
        address _owner
    ) ERC20(_name, _symbol) {
        require(_owner != address(0), "Owner cannot be zero address");
        require(_initialSupply > 0, "Initial supply must be greater than 0");

        // 초기 공급량을 지정된 주소에게 발행
        _mint(_owner, _initialSupply * 10 ** decimals());
    }
}
