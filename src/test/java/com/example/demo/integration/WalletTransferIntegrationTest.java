
package com.example.demo.integration;
import java.util.UUID;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;
import java.util.concurrent.TimeUnit;
import com.example.demo.dto.TransferRequestDTO;
import com.example.demo.entity.User;
import com.example.demo.entity.Wallet;
import com.example.demo.entity.Transaction;
import com.example.demo.entity.TransactionStatus;
import com.example.demo.repository.UserRepository;
import com.example.demo.repository.WalletRepository;
import com.example.demo.repository.TransactionRepository;
import com.example.demo.service.WalletService;
import org.springframework.boot.test.mock.mockito.SpyBean;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.test.context.bean.override.mockito.MockitoSpyBean;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.doThrow;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;

import java.math.BigDecimal;

import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest
class WalletTransferIntegrationTest {

    @Autowired
    private WalletService walletService;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private WalletRepository walletRepository;
    
    
    @MockitoSpyBean
    private TransactionRepository transactionRepository;
    @Test
    void shouldTransferMoneySuccessfully() {
    	String testId = UUID.randomUUID().toString();

    	String senderEmail = "sender-" + testId + "@example.com";
    	String receiverEmail = "receiver-" + testId + "@example.com";
    	String idempotencyKey = "transfer-" + testId;
    	

        // 1. Create sender
        User sender = new User();
        sender.setName("Test Sender");
        sender.setEmail(senderEmail);
        
        sender.setPassword("test-password");
        sender.setRole("USER");

        sender = userRepository.saveAndFlush(sender);
        
        
        // 2. Create receiver
        User receiver = new User();
        receiver.setName("Test Receiver");
        receiver.setEmail(receiverEmail);
        
        receiver.setPassword("test-password");
        receiver.setRole("USER");

        receiver = userRepository.saveAndFlush(receiver);
        
        
        // 3. Create sender wallet with ₹1000
        Wallet senderWallet = new Wallet();
        senderWallet.setUser(sender);
        senderWallet.setBalance(new BigDecimal("1000.00"));

        walletRepository.saveAndFlush(senderWallet);

        // 4. Create receiver wallet with ₹500
        Wallet receiverWallet = new Wallet();
        receiverWallet.setUser(receiver);
        receiverWallet.setBalance(new BigDecimal("500.00"));

        walletRepository.saveAndFlush(receiverWallet);

        // 5. Prepare transfer request
        TransferRequestDTO request = new TransferRequestDTO();
        request.setReceiverEmail(receiver.getEmail());
        request.setAmount(new BigDecimal("100.00"));
        
        request.setIdempotencyKey(idempotencyKey);
        // 6. Execute transfer
        Transaction transaction =
                walletService.transfer(sender.getEmail(), request);

        // 7. Verify updated wallet balances
        Wallet updatedSender =
                walletRepository.findByUserEmail(sender.getEmail())
                        .orElseThrow();

        Wallet updatedReceiver =
                walletRepository.findByUserEmail(receiver.getEmail())
                        .orElseThrow();

        assertEquals(
                0,
                new BigDecimal("900.00")
                        .compareTo(updatedSender.getBalance())
        );

        assertEquals(
                0,
                new BigDecimal("600.00")
                        .compareTo(updatedReceiver.getBalance())
        );

        // 8. Verify transaction
        assertNotNull(transaction.getId());

        assertEquals(
                TransactionStatus.SUCCESS,
                transaction.getStatus()
        );

        // 9. Verify transaction is persisted
        assertTrue(
                transactionRepository.existsById(transaction.getId())
        );
    }

	@Test
	void shouldNotTransferMoneyTwiceForSameIdempotencyKey() {
	
	    String testId = UUID.randomUUID().toString();
	
	    String senderEmail = "sender-" + testId + "@example.com";
	    String receiverEmail = "receiver-" + testId + "@example.com";
	    String idempotencyKey = "duplicate-transfer-" + testId;
	
	    // 1. Create sender
	    User sender = new User();
	    sender.setName("Test Sender");
	    sender.setEmail(senderEmail);
	    sender.setPassword("test-password");
	    sender.setRole("USER");
	    sender = userRepository.saveAndFlush(sender);
	
	    // 2. Create receiver
	    User receiver = new User();
	    receiver.setName("Test Receiver");
	    receiver.setEmail(receiverEmail);
	    receiver.setPassword("test-password");
	    receiver.setRole("USER");
	    receiver = userRepository.saveAndFlush(receiver);
	
	    // 3. Create wallets
	    Wallet senderWallet = new Wallet();
	    senderWallet.setUser(sender);
	    senderWallet.setBalance(new BigDecimal("1000.00"));
	    walletRepository.saveAndFlush(senderWallet);
	
	    Wallet receiverWallet = new Wallet();
	    receiverWallet.setUser(receiver);
	    receiverWallet.setBalance(new BigDecimal("500.00"));
	    walletRepository.saveAndFlush(receiverWallet);
	
	    // 4. Prepare transfer request
	    TransferRequestDTO request = new TransferRequestDTO();
	    request.setReceiverEmail(receiverEmail);
	    request.setAmount(new BigDecimal("100.00"));
	    request.setIdempotencyKey(idempotencyKey);
	
	    // 5. Execute the first transfer
	    Transaction firstTransaction =
	            walletService.transfer(senderEmail, request);
	
	    // 6. Retry the exact same request
	    Transaction secondTransaction =
	            walletService.transfer(senderEmail, request);
	
	    // 7. Both responses must refer to the same transaction
	    assertEquals(firstTransaction.getId(), secondTransaction.getId());
	
	    // 8. Verify sender balance
	    Wallet updatedSender =
	            walletRepository.findByUserEmail(senderEmail).orElseThrow();
	
	    assertEquals(
	            0,
	            new BigDecimal("900.00")
	                    .compareTo(updatedSender.getBalance())
	    );
	
	    // 9. Verify receiver balance
	    Wallet updatedReceiver =
	            walletRepository.findByUserEmail(receiverEmail).orElseThrow();
	
	    assertEquals(
	            0,
	            new BigDecimal("600.00")
	                    .compareTo(updatedReceiver.getBalance())
	    );
	
	    // 10. Verify transaction
	    assertEquals(TransactionStatus.SUCCESS, firstTransaction.getStatus());
	    assertTrue(transactionRepository.existsById(firstTransaction.getId()));
	}

	@Test
	void shouldRejectDifferentAmountWithSameIdempotencyKey() {
	
	    String testId = UUID.randomUUID().toString();
	
	    String senderEmail = "sender-" + testId + "@example.com";
	    String receiverEmail = "receiver-" + testId + "@example.com";
	    String idempotencyKey = "payment-" + testId;
	
	    // 1. Create sender
	    User sender = new User();
	    sender.setName("Test Sender");
	    sender.setEmail(senderEmail);
	    sender.setPassword("test-password");
	    sender.setRole("USER");
	    sender = userRepository.saveAndFlush(sender);
	
	    // 2. Create receiver
	    User receiver = new User();
	    receiver.setName("Test Receiver");
	    receiver.setEmail(receiverEmail);
	    receiver.setPassword("test-password");
	    receiver.setRole("USER");
	    receiver = userRepository.saveAndFlush(receiver);
	
	    // 3. Create wallets
	    Wallet senderWallet = new Wallet();
	    senderWallet.setUser(sender);
	    senderWallet.setBalance(new BigDecimal("1000.00"));
	    walletRepository.saveAndFlush(senderWallet);
	
	    Wallet receiverWallet = new Wallet();
	    receiverWallet.setUser(receiver);
	    receiverWallet.setBalance(new BigDecimal("500.00"));
	    walletRepository.saveAndFlush(receiverWallet);
	
	    // 4. First request: Transfer ₹100
	    TransferRequestDTO firstRequest = new TransferRequestDTO();
	    firstRequest.setReceiverEmail(receiverEmail);
	    firstRequest.setAmount(new BigDecimal("100.00"));
	    firstRequest.setIdempotencyKey(idempotencyKey);
	
	    Transaction firstTransaction =
	            walletService.transfer(senderEmail, firstRequest);
	
	    // 5. Second request: Same key, different amount
	    TransferRequestDTO secondRequest = new TransferRequestDTO();
	    secondRequest.setReceiverEmail(receiverEmail);
	    secondRequest.setAmount(new BigDecimal("200.00"));
	    secondRequest.setIdempotencyKey(idempotencyKey);
	
	    // 6. Expect rejection
	    assertThrows(
	            IllegalArgumentException.class,
	            () -> walletService.transfer(senderEmail, secondRequest)
	    );
	
	    // 7. Verify balances
	    Wallet updatedSender =
	            walletRepository.findByUserEmail(senderEmail).orElseThrow();
	
	    Wallet updatedReceiver =
	            walletRepository.findByUserEmail(receiverEmail).orElseThrow();
	
	    assertEquals(
	            0,
	            new BigDecimal("900.00").compareTo(updatedSender.getBalance())
	    );
	
	    assertEquals(
	            0,
	            new BigDecimal("600.00").compareTo(updatedReceiver.getBalance())
	    );
	
	    // 8. Original transaction remains successful
	    assertEquals(TransactionStatus.SUCCESS, firstTransaction.getStatus());
	}

	@Test
	void shouldRejectTransferWhenBalanceIsInsufficient() {
	
	    String testId = UUID.randomUUID().toString();
	
	    String senderEmail = "sender-" + testId + "@example.com";
	    String receiverEmail = "receiver-" + testId + "@example.com";
	    String idempotencyKey = "insufficient-" + testId;
	
	    // 1. Create sender
	    User sender = new User();
	    sender.setName("Test Sender");
	    sender.setEmail(senderEmail);
	    sender.setPassword("test-password");
	    sender.setRole("USER");
	    sender = userRepository.saveAndFlush(sender);
	
	    // 2. Create receiver
	    User receiver = new User();
	    receiver.setName("Test Receiver");
	    receiver.setEmail(receiverEmail);
	    receiver.setPassword("test-password");
	    receiver.setRole("USER");
	    receiver = userRepository.saveAndFlush(receiver);
	
	    // 3. Create wallets
	    Wallet senderWallet = new Wallet();
	    senderWallet.setUser(sender);
	    senderWallet.setBalance(new BigDecimal("500.00"));
	    walletRepository.saveAndFlush(senderWallet);
	
	    Wallet receiverWallet = new Wallet();
	    receiverWallet.setUser(receiver);
	    receiverWallet.setBalance(new BigDecimal("200.00"));
	    walletRepository.saveAndFlush(receiverWallet);
	
	    // 4. Prepare ₹1000 transfer request
	    TransferRequestDTO request = new TransferRequestDTO();
	    request.setReceiverEmail(receiverEmail);
	    request.setAmount(new BigDecimal("1000.00"));
	    request.setIdempotencyKey(idempotencyKey);
	
	    // 5. Expect transfer rejection
	    assertThrows(
	            IllegalArgumentException.class,
	            () -> walletService.transfer(senderEmail, request)
	    );
	
	    // 6. Verify sender balance remains unchanged
	    Wallet updatedSender =
	            walletRepository.findByUserEmail(senderEmail).orElseThrow();
	
	    assertEquals(
	            0,
	            new BigDecimal("500.00").compareTo(updatedSender.getBalance())
	    );
	
	    // 7. Verify receiver balance remains unchanged
	    Wallet updatedReceiver =
	            walletRepository.findByUserEmail(receiverEmail).orElseThrow();
	
	    assertEquals(
	            0,
	            new BigDecimal("200.00").compareTo(updatedReceiver.getBalance())
	    );
	
	    // 8. Verify no successful transaction exists for this key
	    assertTrue(
	            transactionRepository.findByIdempotencyKey(idempotencyKey)
	                    .isEmpty()
	    );
	}

	@Test
	void shouldPreventOverdraftDuringConcurrentTransfers() throws Exception {
	
	    String testId = UUID.randomUUID().toString();
	
	    String senderEmail = "sender-" + testId + "@example.com";
	    String aliceEmail = "alice-" + testId + "@example.com";
	    String bobEmail = "bob-" + testId + "@example.com";
	
	    // 1. Create sender
	    User sender = new User();
	    sender.setName("Concurrent Sender");
	    sender.setEmail(senderEmail);
	    sender.setPassword("test-password");
	    sender.setRole("USER");
	    sender = userRepository.saveAndFlush(sender);
	
	    // 2. Create Alice
	    User alice = new User();
	    alice.setName("Alice");
	    alice.setEmail(aliceEmail);
	    alice.setPassword("test-password");
	    alice.setRole("USER");
	    alice = userRepository.saveAndFlush(alice);
	
	    // 3. Create Bob
	    User bob = new User();
	    bob.setName("Bob");
	    bob.setEmail(bobEmail);
	    bob.setPassword("test-password");
	    bob.setRole("USER");
	    bob = userRepository.saveAndFlush(bob);
	
	    // 4. Create wallets
	    Wallet senderWallet = new Wallet();
	    senderWallet.setUser(sender);
	    senderWallet.setBalance(new BigDecimal("1000.00"));
	    walletRepository.saveAndFlush(senderWallet);
	
	    Wallet aliceWallet = new Wallet();
	    aliceWallet.setUser(alice);
	    aliceWallet.setBalance(new BigDecimal("0.00"));
	    walletRepository.saveAndFlush(aliceWallet);
	
	    Wallet bobWallet = new Wallet();
	    bobWallet.setUser(bob);
	    bobWallet.setBalance(new BigDecimal("0.00"));
	    walletRepository.saveAndFlush(bobWallet);
	
	    // 5. Prepare two different transfer requests
	    TransferRequestDTO requestA = new TransferRequestDTO();
	    requestA.setReceiverEmail(aliceEmail);
	    requestA.setAmount(new BigDecimal("700.00"));
	    requestA.setIdempotencyKey("concurrent-A-" + testId);
	
	    TransferRequestDTO requestB = new TransferRequestDTO();
	    requestB.setReceiverEmail(bobEmail);
	    requestB.setAmount(new BigDecimal("700.00"));
	    requestB.setIdempotencyKey("concurrent-B-" + testId);
	
	    // 6. Synchronize both requests before execution
	    CountDownLatch ready = new CountDownLatch(2);
	    CountDownLatch start = new CountDownLatch(1);
	
	    ExecutorService executor = Executors.newFixedThreadPool(2);
	
	    try {
	        Future<Boolean> resultA = executor.submit(() -> {
	            ready.countDown();
	            start.await();
	
	            try {
	                walletService.transfer(senderEmail, requestA);
	                return true;
	            } catch (IllegalArgumentException e) {
	                return false;
	            }
	        });
	
	        Future<Boolean> resultB = executor.submit(() -> {
	            ready.countDown();
	            start.await();
	
	            try {
	                walletService.transfer(senderEmail, requestB);
	                return true;
	            } catch (IllegalArgumentException e) {
	                return false;
	            }
	        });
	
	        // Wait until both threads are ready
	        assertTrue(ready.await(10, TimeUnit.SECONDS));
	
	        // Release both requests
	        start.countDown();
	
	        boolean transferASucceeded =
	                resultA.get(30, TimeUnit.SECONDS);
	
	        boolean transferBSucceeded =
	                resultB.get(30, TimeUnit.SECONDS);
	
	        // 7. Exactly one transfer should succeed
	        assertNotEquals(transferASucceeded, transferBSucceeded);
	
	    } finally {
	        executor.shutdownNow();
	    }
	
	    // 8. Verify final balances
	    Wallet updatedSender =
	            walletRepository.findByUserEmail(senderEmail).orElseThrow();
	
	    Wallet updatedAlice =
	            walletRepository.findByUserEmail(aliceEmail).orElseThrow();
	
	    Wallet updatedBob =
	            walletRepository.findByUserEmail(bobEmail).orElseThrow();
	
	    assertEquals(
	            0,
	            new BigDecimal("300.00").compareTo(updatedSender.getBalance())
	    );
	
	    BigDecimal totalReceived =
	            updatedAlice.getBalance().add(updatedBob.getBalance());
	
	    assertEquals(
	            0,
	            new BigDecimal("700.00").compareTo(totalReceived)
	    );
	
	    // 9. Verify sender never has a negative balance
	    assertTrue(updatedSender.getBalance().compareTo(BigDecimal.ZERO) >= 0);
	}

	@Test
	void shouldRollbackWalletBalancesWhenTransactionSaveFails() {
	
	    String testId = UUID.randomUUID().toString();
	
	    String senderEmail = "sender-" + testId + "@example.com";
	    String receiverEmail = "receiver-" + testId + "@example.com";
	    String idempotencyKey = "rollback-" + testId;
	
	    // 1. Create sender
	    User sender = new User();
	    sender.setName("Rollback Sender");
	    sender.setEmail(senderEmail);
	    sender.setPassword("test-password");
	    sender.setRole("USER");
	    sender = userRepository.saveAndFlush(sender);
	
	    // 2. Create receiver
	    User receiver = new User();
	    receiver.setName("Rollback Receiver");
	    receiver.setEmail(receiverEmail);
	    receiver.setPassword("test-password");
	    receiver.setRole("USER");
	    receiver = userRepository.saveAndFlush(receiver);
	
	    // 3. Create wallets
	    Wallet senderWallet = new Wallet();
	    senderWallet.setUser(sender);
	    senderWallet.setBalance(new BigDecimal("1000.00"));
	    walletRepository.saveAndFlush(senderWallet);
	
	    Wallet receiverWallet = new Wallet();
	    receiverWallet.setUser(receiver);
	    receiverWallet.setBalance(new BigDecimal("500.00"));
	    walletRepository.saveAndFlush(receiverWallet);
	
	    // 4. Prepare transfer
	    TransferRequestDTO request = new TransferRequestDTO();
	    request.setReceiverEmail(receiverEmail);
	    request.setAmount(new BigDecimal("100.00"));
	    request.setIdempotencyKey(idempotencyKey);
	
	    // 5. Simulate database failure when saving transaction
	    doThrow(new DataIntegrityViolationException(
	            "Simulated transaction database failure"
	    )).when(transactionRepository).saveAndFlush(any(Transaction.class));
	
	    // 6. Execute transfer and expect failure
	    assertThrows(
	            DataIntegrityViolationException.class,
	            () -> walletService.transfer(senderEmail, request)
	    );
	
	    // 7. Verify both balances rolled back
	    Wallet updatedSender =
	            walletRepository.findByUserEmail(senderEmail).orElseThrow();
	
	    Wallet updatedReceiver =
	            walletRepository.findByUserEmail(receiverEmail).orElseThrow();
	
	    assertEquals(
	            0,
	            new BigDecimal("1000.00")
	                    .compareTo(updatedSender.getBalance())
	    );
	
	    assertEquals(
	            0,
	            new BigDecimal("500.00")
	                    .compareTo(updatedReceiver.getBalance())
	    );
	
	    // 8. Verify no successful transaction was persisted
	    assertTrue(
	            transactionRepository.findByIdempotencyKey(idempotencyKey)
	                    .isEmpty()
	    );
	}

	@Test
	void shouldRejectZeroAndNegativeTransferAmounts() {
	
	    String testId = UUID.randomUUID().toString();
	
	    String senderEmail = "sender-" + testId + "@example.com";
	    String receiverEmail = "receiver-" + testId + "@example.com";
	
	    User sender = new User();
	    sender.setName("Test Sender");
	    sender.setEmail(senderEmail);
	    sender.setPassword("test-password");
	    sender.setRole("USER");
	    sender = userRepository.saveAndFlush(sender);
	
	    User receiver = new User();
	    receiver.setName("Test Receiver");
	    receiver.setEmail(receiverEmail);
	    receiver.setPassword("test-password");
	    receiver.setRole("USER");
	    receiver = userRepository.saveAndFlush(receiver);
	
	    Wallet senderWallet = new Wallet();
	    senderWallet.setUser(sender);
	    senderWallet.setBalance(new BigDecimal("1000.00"));
	    walletRepository.saveAndFlush(senderWallet);
	
	    Wallet receiverWallet = new Wallet();
	    receiverWallet.setUser(receiver);
	    receiverWallet.setBalance(new BigDecimal("500.00"));
	    walletRepository.saveAndFlush(receiverWallet);
	
	    // Test zero amount
	    TransferRequestDTO zeroRequest = new TransferRequestDTO();
	    zeroRequest.setReceiverEmail(receiverEmail);
	    zeroRequest.setAmount(BigDecimal.ZERO);
	    zeroRequest.setIdempotencyKey("zero-" + testId);
	
	    assertThrows(
	            IllegalArgumentException.class,
	            () -> walletService.transfer(senderEmail, zeroRequest)
	    );
	
	    // Test negative amount
	    TransferRequestDTO negativeRequest = new TransferRequestDTO();
	    negativeRequest.setReceiverEmail(receiverEmail);
	    negativeRequest.setAmount(new BigDecimal("-100.00"));
	    negativeRequest.setIdempotencyKey("negative-" + testId);
	
	    assertThrows(
	            IllegalArgumentException.class,
	            () -> walletService.transfer(senderEmail, negativeRequest)
	    );
	
	    // Verify balances remain unchanged
	    Wallet updatedSender =
	            walletRepository.findByUserEmail(senderEmail).orElseThrow();
	
	    Wallet updatedReceiver =
	            walletRepository.findByUserEmail(receiverEmail).orElseThrow();
	
	    assertEquals(
	            0,
	            new BigDecimal("1000.00")
	                    .compareTo(updatedSender.getBalance())
	    );
	
	    assertEquals(
	            0,
	            new BigDecimal("500.00")
	                    .compareTo(updatedReceiver.getBalance())
	    );
	}
	
	@Test
	void shouldRejectTransferWhenReceiverWalletDoesNotExist() {
	
	    String testId = UUID.randomUUID().toString();
	
	    String senderEmail = "sender-" + testId + "@example.com";
	    String receiverEmail = "missing-" + testId + "@example.com";
	
	    // 1. Create sender
	    User sender = new User();
	    sender.setName("Test Sender");
	    sender.setEmail(senderEmail);
	    sender.setPassword("test-password");
	    sender.setRole("USER");
	    sender = userRepository.saveAndFlush(sender);
	
	    // 2. Create sender wallet only
	    Wallet senderWallet = new Wallet();
	    senderWallet.setUser(sender);
	    senderWallet.setBalance(new BigDecimal("1000.00"));
	    walletRepository.saveAndFlush(senderWallet);
	
	    // 3. Prepare transfer to an email with no user/wallet
	    TransferRequestDTO request = new TransferRequestDTO();
	    request.setReceiverEmail(receiverEmail);
	    request.setAmount(new BigDecimal("100.00"));
	    request.setIdempotencyKey("missing-receiver-" + testId);
	
	    // 4. Expect rejection
	    assertThrows(
	            RuntimeException.class,
	            () -> walletService.transfer(senderEmail, request)
	    );
	
	    // 5. Verify sender balance remains unchanged
	    Wallet updatedSender =
	            walletRepository.findByUserEmail(senderEmail).orElseThrow();
	
	    assertEquals(
	            0,
	            new BigDecimal("1000.00")
	                    .compareTo(updatedSender.getBalance())
	    );
	
	    // 6. Verify no successful transaction exists
	    assertTrue(
	            transactionRepository.findByIdempotencyKey(
	                    request.getIdempotencyKey()
	            ).isEmpty()
	    );
	}





}
